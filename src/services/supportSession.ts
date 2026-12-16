import type {createDistress} from './distress';

type Api=ReturnType<typeof createDistress>;
export type SupportState={phase:'home'|'countdown'|'sending'|'waiting'|'acknowledged'|'unavailable'|'unconfirmed';
  name?:string|null;escalations?:number;sentAt?:number;
  /** A later request failed, but an earlier alert is still waiting for an answer. */
  earlier?:boolean};
/** In memory only: the alert still waiting for an answer after the help page was closed. */
export type SupportMemory={current?:{id:number;state:SupportState}};
/** The server stops looking for someone after a day. */
const TRACKED=86_400_000;

export function rememberedSupport(memory:SupportMemory,now=Date.now()){
  const saved=memory.current;
  if(saved&&now-(saved.state.sentAt??0)<TRACKED)return saved;
  memory.current=undefined;
  return undefined;
}

export function supportSession(api:Api,notify:(state:SupportState)=>void,memory:SupportMemory={}){
  const saved=rememberedSupport(memory);
  let state:SupportState=saved?.state??{phase:'home'};
  let before:SupportState={phase:'home'};
  let active=false;
  let id=saved?.id;
  let reading:AbortController|undefined;
  let attempt=0;
  let recheck=false;
  function set(next:SupportState){state=next;notify(next);}
  function failed(phase:'unavailable'|'unconfirmed'){
    set({phase,...(rememberedSupport(memory)?{earlier:true}:{})});
  }
  function show(result:Awaited<ReturnType<Api['request']>>){
    if(result.state==='unavailable'){failed('unavailable');return;}
    // Only a confirmed answer can interrupt a countdown for a second request.
    if((state.phase==='countdown'||state.earlier)&&result.state==='PENDING')return;
    const sentAt=result.id===id?memory.current?.state.sentAt??Date.now():Date.now();
    id=result.id;
    const waiting=result.state!=='ACKNOWLEDGED';
    set({phase:waiting?'waiting':'acknowledged',sentAt,
      name:result.name?.includes('@')?null:result.name,escalations:result.escalations??0});
    memory.current=waiting?{id,state}:undefined;
  }
  function cancel(){
    if(state.phase==='countdown')set(before);
  }
  function visible(value:boolean){
    active=value;
    if(!value){cancel();recheck=false;reading?.abort();reading=undefined;}
  }
  function begin(){
    if(!active||!['home','unconfirmed','unavailable'].includes(state.phase))return;
    before=state;
    set({phase:'countdown'});
  }
  /** A new alert while the first one stays unanswered. Cancelling returns to the first one. */
  function again(){
    if(!active||state.phase!=='waiting')return;
    before=state;
    set({phase:'countdown'});
  }
  async function confirm(){
    if(!active||state.phase!=='countdown')return;
    // An older status check belongs to the previous alert only.
    recheck=false;
    reading?.abort();
    reading=undefined;
    const version=++attempt;
    set({phase:'sending'});
    try{
      const result=await api.request(true);
      if(version===attempt)show(result);
    }catch{if(version===attempt)failed('unconfirmed');}
  }
  // A socket event is only a hint. Never display an acknowledgement without a fresh read.
  function acknowledged(alertId:number){
    if(!active||alertId!==id||memory.current?.id!==alertId)return;
    if(reading){recheck=true;return;}
    void follow(true);
  }
  async function follow(fromSignal=false){
    if(!active||reading||!id)return;
    if(state.phase!=='waiting'&&!state.earlier&&!(fromSignal&&state.phase==='countdown'))return;
    const controller=new AbortController();
    reading=controller;
    try{
      const result=await api.follow(id,controller.signal);
      if(!controller.signal.aborted&&result.state!=='unavailable'&&result.id===id)show(result);
    }catch{
      // A lost status check cannot invalidate an already confirmed request.
    }finally{
      if(reading===controller){
        reading=undefined;
        if(recheck){
          recheck=false;
          if(memory.current?.id===id)void follow(true);
        }
      }
    }
  }
  function dispose(){attempt++;active=false;recheck=false;reading?.abort();reading=undefined;}
  return {begin,again,cancel,visible,confirm,follow,acknowledged,dispose};
}
