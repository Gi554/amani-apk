import {whileActive} from '../services/whileActive';
import {useEffect,useState} from 'react';
import {AppState} from 'react-native';
import {AlertCountdownScreen,AlertStatusScreen,HelpScreen,type EmergencyContact} from '../screens/help';
import {rememberedSupport,supportSession,type SupportMemory,type SupportState} from '../services/supportSession';
import type {createDistress} from '../services/distress';

const memory:SupportMemory={};
/** At sign-out: the next account must not see this alert. */
export function forgetSupport(){memory.current=undefined;}

export type SupportAccess={
  api:ReturnType<typeof createDistress>;
  verifiedContacts:readonly EmergencyContact[];
  call:(number:string)=>void;
};
type Props={onAcknowledged:(listener:(id:number)=>void)=>()=>void;access:SupportAccess;close:()=>void;ground:()=>void;visible:boolean;
  dismiss:{current:()=>void};
  /** True from the countdown to the reply: a call must not interrupt the alert. */
  alerting:{current:boolean}};

export function SupportFlow({onAcknowledged,access,close,ground,visible,dismiss,alerting}:Props){
  const [state,show]=useState<SupportState>(()=>rememberedSupport(memory)?.state??{phase:'home'});
  const [session]=useState(()=>supportSession(access.api,show,memory));
  useEffect(()=>()=>session.dispose(),[session]);
  useEffect(()=>{
    if(visible)return onAcknowledged(session.acknowledged);
  },[visible,onAcknowledged,session]);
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
    if(!visible||(state.phase!=='waiting'&&!state.earlier))return;
    return whileActive(AppState,()=>{
      const interval=setInterval(()=>void session.follow(),10000);
      return ()=>clearInterval(interval);
    });
  },[session,visible,state.phase,state.earlier]);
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
    name={state.name??null} escalations={state.escalations} sentAt={state.sentAt} earlier={state.earlier} onGrounding={ground}
    onRetry={state.phase==='waiting'?session.again:session.begin} onClose={close}/>;
}
