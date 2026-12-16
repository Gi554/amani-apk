import {createContext,useContext,useEffect,useRef,useState} from 'react';
import {AppState} from 'react-native';
import {watchVoiceFocus} from '../services/voiceFocus';
import type {SelectedFile} from '../services/messaging';
import type {VoiceRecording} from '../screens/talk';
import {useVoiceRecorder} from './useVoiceRecorder';

export const VoiceBlocked=createContext(false);
const initial={seconds:0,levels:[] as number[],position:0,playing:false,error:false};

export function useChatVoice(send:(file:SelectedFile)=>Promise<boolean>,enabled:boolean,ticket:()=>()=>boolean):VoiceRecording|undefined{
  const blocked=useContext(VoiceBlocked);
  const recorder=useVoiceRecorder();
  const [meter,setMeter]=useState(initial);
  const phase=recorder?.state.phase;
  const monitor=recorder?.monitor;
  const cancel=recorder?.cancel;
  const hold=recorder?.hold;
  const revision=useRef(0);
  const focus=useRef<ReturnType<typeof watchVoiceFocus>|null>(null);
  useEffect(()=>{
    if(!hold)return;
    const guard=watchVoiceFocus(AppState,hold,()=>{
      revision.current++;
      setMeter(old=>({...old,playing:false,position:0}));
    });
    focus.current=guard;
    return ()=>{guard.stop();focus.current=null;};
  },[hold]);
  useEffect(()=>{
    if(phase==='recording'&&!focus.current?.active())void hold?.();
  },[phase,hold]);
  useEffect(()=>{
    if(!blocked)return;
    revision.current++;
    setMeter(old=>({...old,playing:false,position:0}));
    if(phase==='permission')void cancel?.();
    else void hold?.();
  },[blocked,phase,cancel,hold]);

  async function sample(command:'sample'|'toggle'|'seek',seconds=0){
    if(blocked||!focus.current?.active())return;
    const version=revision.current;
    try{
      const data=await monitor?.(command,Math.round(seconds*1000));
      if(!data||version!==revision.current)return;
      setMeter(old=>phase==='recording'
        ? {...initial,seconds:data.elapsed/1000,levels:[...old.levels.slice(-31),Math.sqrt(Math.max(0,Math.min(1,data.level)))]}
        : {...old,playing:data.playing,position:data.elapsed/1000,error:false});
    }catch{
      if(version===revision.current)setMeter(old=>({...old,playing:false,error:true}));
    }
  }
  useEffect(()=>{
    if(phase==='idle'||phase==='permission')setMeter(initial);
    if(blocked||(phase!=='recording' && !(phase==='ready'&&meter.playing)))return;
    const timer=setInterval(()=>void sample('sample'),150);
    return ()=>{clearInterval(timer);revision.current++;};
  },[phase,meter.playing,monitor,blocked]);

  if(!recorder)return;
  const {state}=recorder;
  const clip='clip' in state?state.clip:undefined;
  const error=state.phase==='error'?(state.reason==='permission'?
    'Autorisez le micro pour enregistrer un message vocal.':'Enregistrement interrompu. Réessayez.'):null;
  return {
    status:clip?'ready':phase==='recording'||phase==='finishing'?'recording':'idle',
    sending:phase==='sending',
    seconds:clip?clip.durationMs/1000:meter.seconds,
    maxSeconds:recorder.limitMs/1000,levels:meter.levels,error,
    onStart:()=>{if(enabled&&!blocked&&focus.current?.active())void recorder.start();},
    onStop:()=>void recorder.finish(),
    onDiscard:()=>void recorder.cancel(),
    onSend:()=>{
      if(!enabled||blocked||!focus.current?.active())return Promise.resolve(false);
      const focused=focus.current.ticket();
      const valid=ticket();
      return recorder.sendConfirmed(file=>valid()&&focused()?send(file):Promise.resolve(false));
    },
    playback:clip?{
      status:meter.playing?'playing':'paused',position:meter.position,duration:clip.durationMs/1000,
      onToggle:()=>void sample('toggle'),onSeek:seconds=>void sample('seek',seconds),
      error:meter.error?'Réécoute indisponible. Réessayez.':null,
    }:undefined,
  };
}
