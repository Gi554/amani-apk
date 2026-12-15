import type {createCalls} from './calls';
import type {createCallEvents} from './liveChat';
type Incoming=ReturnType<typeof createCalls>['incoming'];
type Ring=Awaited<ReturnType<Incoming>>[number];

// A signal only wakes a REST check. Never display a caller or accept a call from the payload.
export function watchIncoming(incoming:Incoming,listen:ReturnType<typeof createCallEvents>,show:(ring:Ring)=>void){
  const c=new AbortController();
  let reading=false,again=false;
  async function check(){
    if(c.signal.aborted)return;
    if(reading){again=true;return;}
    reading=true;
    try{
      const list=await incoming(c.signal);
      const ring=list.find(r=>r.status==='pending'&&r.caller&&r.receiver);
      if(ring&&!c.signal.aborted&&!again)show(ring);
    }catch{/* The next foreground check will retry. */}
    finally{
      reading=false;
      if(again){again=false;void check();}
    }
  }
  const stop=listen(()=>void check());
  void check();
  const timer=setInterval(()=>{if(!reading)void check();},10000);
  return ()=>{c.abort();clearInterval(timer);stop();};
}
