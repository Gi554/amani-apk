import {useContext,useEffect,useState} from 'react';
import {AppState} from 'react-native';
import {requireOptionalNativeModule} from 'expo';
import type {AudioPlayback} from '../components';
import {createPlayback,type LoadSound,type PlaybackDevice,type Track} from '../services/playback';
import {VoiceBlocked} from './useChatVoice';

const device=requireOptionalNativeModule<PlaybackDevice>('AmaniPlayback');
export function usePlayback(scope:string,load:LoadSound,disabled=false,loadLimitMs?:number){
  const covered=useContext(VoiceBlocked);
  const blocked=covered||disabled;
  const [track,show]=useState<Track|null>(null);
  const [player]=useState(()=>device?createPlayback(device,show,loadLimitMs):null);
  useEffect(()=>{
    if(!player)return;
    const sub=AppState.addEventListener('change',s=>{if(s!=='active')void player.pause();});
    return ()=>{sub.remove();player.stop();};
  },[scope,player]);
  useEffect(()=>{if(disabled)player?.stop();},[player,disabled]);
  useEffect(()=>{if(covered)void player?.pause();},[player,covered]);
  useEffect(()=>{
    if(!player||track?.status!=='playing')return;
    const timer=setInterval(()=>void player.tick(),250);
    return ()=>clearInterval(timer);
  },[player,track?.status]);
  function playbackOf(id:string):AudioPlayback|undefined{
    if(!player)return;
    const selected=track?.id===id?track:null;
    return {
      status:selected?.status??'paused',position:selected?.position??0,
      duration:selected?.duration??null,error:selected?.error,
      onToggle:()=>{if(!blocked&&AppState.currentState==='active')void player.toggle(id,load);},
      onSeek:selected?.duration?seconds=>void player.seek(id,seconds):undefined
    };
  }
  return {playbackOf,stop:player?.stop,playingId:track?.id};
}
