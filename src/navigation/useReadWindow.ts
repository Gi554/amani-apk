import {useEffect,useState} from 'react';
import {AppState} from 'react-native';
import {readWindows} from '../services/whileActive';

// Keep the screen mounted. Only the lifetime of its reads changes.
export function useReadWindow(visible:boolean){
  const [window,setWindow]=useState<AbortSignal>();
  useEffect(()=>{
    if(visible)return readWindows(AppState,setWindow);
  },[visible]);
  return visible&&!window?.aborted?window:undefined;
}
