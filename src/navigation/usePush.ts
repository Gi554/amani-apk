import {useEffect,useRef,useState} from 'react';
import {pushRegistration,type PushRegistry,type PushState} from '../services/pushRegistration';

export type PushControl={state:PushState;change:(enabled:boolean)=>void};

export function usePush(registry?:PushRegistry):PushControl|undefined{
  const [state,show]=useState<PushState>('busy');
  const active=useRef<ReturnType<typeof pushRegistration>|null>(null);
  useEffect(()=>{
    if(!registry)return;
    let live=true;
    show('busy');
    void import('./androidPush').then(({androidPush})=>{
      if(!live)return;
      const session=pushRegistration(registry,androidPush,show);
      active.current=session;
      void session.restore();
    }).catch(()=>{if(live)show('unknown');});
    return ()=>{live=false;active.current?.dispose();active.current=null;};
  },[registry]);
  if(!registry)return;
  return {state,change:enabled=>{void active.current?.change(enabled);}};
}
