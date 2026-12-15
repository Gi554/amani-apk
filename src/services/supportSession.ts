import type {createDistress} from './distress';

type Api=ReturnType<typeof createDistress>;
export type SupportState={phase:'home'|'countdown'|'sending'|'waiting'|'acknowledged'|'unavailable'|'unconfirmed';
  name?:string|null;escalations?:number};

export function supportSession(api:Api,notify:(state:SupportState)=>void){
  let state:SupportState={phase:'home'};
  let active=false;
  let id:number|undefined;
  let reading:AbortController|undefined;
  let attempt=0;
  function set(next:SupportState){state=next;notify(next);}
  function show(result:Awaited<ReturnType<Api['request']>>){
    if(result.state==='unavailable'){set({phase:'unavailable'});return;}
    id=result.id;
    set({phase:result.state==='ACKNOWLEDGED'?'acknowledged':'waiting',
      name:result.name?.includes('@')?null:result.name,escalations:result.escalations??0});
  }
  function cancel(){
    if(state.phase==='countdown')set({phase:'home'});
  }
  function visible(value:boolean){
    active=value;
    if(!value){cancel();reading?.abort();reading=undefined;}
  }
  function begin(){
    if(!active||!['home','unconfirmed','unavailable'].includes(state.phase))return;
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
  return {begin,cancel,visible,confirm,follow,dispose};
}
