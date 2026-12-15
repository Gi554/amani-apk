import {useEffect,useMemo,useState} from 'react';
import {Alert,AppState} from 'react-native';
import {requireOptionalNativeModule} from 'expo';
import {StringsScreen} from '../screens/breathe';
import {stringSound} from '../services/stringSound';

const native=requireOptionalNativeModule<Parameters<typeof stringSound>[0]>('AmaniStrings');

export function StringActivity({onDone}:{onDone:()=>void}){
  const sound=useMemo(()=>native?stringSound(native):null,[]);
  const [on,setOn]=useState(false);
  useEffect(()=>{
    if(!sound)return;
    const sub=AppState.addEventListener('change',state=>{
      if(state!=='active'){sound.mute();setOn(false);}
    });
    return ()=>{sub.remove();sound.mute();};
  },[sound]);
  function toggle(){
    if(!sound||AppState.currentState!=='active')return;
    try{
      const next=sound.toggle();
      setOn(next);
      if(on||next)return;
    }catch{
      sound.mute();
      setOn(false);
    }
    Alert.alert('Son indisponible','Vous pouvez continuer à jouer en silence.');
  }
  return <StringsScreen onDone={onDone} onPluck={sound?.pluck}
    sound={sound?{on,onToggle:toggle}:undefined}/>;
}
