import type {createDistress} from './distress';

type Api=ReturnType<typeof createDistress>;
export type SupportState={phase:'home'|'countdown'|'sending'|'waiting'|'acknowledged'|'unavailable'|'unconfirmed';
  name?:string|null;escalations?:number;sentAt?:number};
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
  function set(next:SupportState){state=next;notify(next);}
  function show(result:Awaited<ReturnType<Api['request']>>){
    if(result.state==='unavailable'){set({phase:'unavailable'});return;}
    const sentAt=result.id===id&&state.sentAt?state.sentAt:Date.now();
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
    if(!value){cancel();reading?.abort();reading=undefined;}
  }
  function begin(){
    if(!active||!['home','unconfirmed','unavailable'].includes(state.phase))return;
    before={phase:'home'};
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
    const version=++attempt;
    set({phase:'sending'});
    try{
      const result=await api.request(true);
      if(version===attempt)show(result);
    }catch{if(version===attempt)set({phase:'unconfirmed'});}
  }
  async function follow(){
    if(!active||reading||!id||state.phase!=='waiting')return;
    const controller=new AbortController();
    reading=controller;
    try{
      const result=await api.follow(id,controller.signal);
      if(!controller.signal.aborted&&result.state!=='unavailable'&&result.id===id)show(result);
    }catch{
      // A lost status check cannot invalidate an already confirmed request.
    }finally{if(reading===controller)reading=undefined;}
  }
  function dispose(){attempt++;active=false;reading?.abort();reading=undefined;}
  return {begin,again,cancel,visible,confirm,follow,dispose};
}
