import {useEffect,useState} from 'react';
import {AppState} from 'react-native';
import {AlertCountdownScreen,AlertStatusScreen,HelpScreen,type EmergencyContact} from '../screens/help';
import {supportSession,type SupportState} from '../services/supportSession';
import type {createDistress} from '../services/distress';

export type SupportAccess={
  api:ReturnType<typeof createDistress>;
  verifiedContacts:readonly EmergencyContact[];
  call:(number:string)=>void;
};
type Props={access:SupportAccess;close:()=>void;ground:()=>void;visible:boolean;
  dismiss:{current:()=>void};
  /** True from the countdown to the reply: a call must not interrupt the alert. */
  alerting:{current:boolean}};

export function SupportFlow({access,close,ground,visible,dismiss,alerting}:Props){
  const [state,show]=useState<SupportState>({phase:'home'});
  const [session]=useState(()=>supportSession(access.api,show));
  useEffect(()=>()=>session.dispose(),[session]);
  useEffect(()=>{
    const update=()=>{
      session.visible(visible&&AppState.currentState==='active');
      void session.follow();
    };
    update();
    const sub=AppState.addEventListener('change',update);
    return ()=>{sub.remove();session.visible(false);};
  },[session,visible]);
  useEffect(()=>{
    if(!visible||state.phase!=='waiting')return;
    const interval=setInterval(()=>void session.follow(),10000);
    return ()=>clearInterval(interval);
  },[session,visible,state.phase]);
  useEffect(()=>{
    dismiss.current=()=>{
      if(state.phase==='countdown')session.cancel();
      else if(state.phase!=='sending')close();
    };
    return ()=>{dismiss.current=()=>{};};
  },[dismiss,close,state.phase,session]);
  useEffect(()=>{
    alerting.current=state.phase==='countdown'||state.phase==='sending';
    return ()=>{alerting.current=false;};
  },[alerting,state.phase]);
  const contacts=access.verifiedContacts;
  function onCall(number:string){
    session.cancel();
    if(contacts.some(contact=>contact.number===number))access.call(number);
  }
  if(state.phase==='home')return <HelpScreen contacts={contacts} onCall={onCall}
    onAlert={session.begin} onBack={close} onGrounding={ground}/>;
  if(state.phase==='countdown')return <AlertCountdownScreen contacts={contacts} onCall={onCall}
    onCancel={session.cancel} onSend={()=>{
      if(visible&&AppState.currentState==='active')void session.confirm();
      else session.cancel();
    }}/>;
  return <AlertStatusScreen contacts={contacts} onCall={onCall} state={state.phase}
    name={state.name??null} escalations={state.escalations} onGrounding={ground}
    onRetry={session.begin} onClose={close}/>;
}
