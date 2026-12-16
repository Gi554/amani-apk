import type {createLiveChat} from './liveChat';
type Listen=ReturnType<typeof createLiveChat>;

export function syncConversation(listen:Listen,id:string,read:()=>Promise<void|boolean>,status:(retrying:boolean)=>void){
  let closed=false;
  let busy=false;
  let dirty=false;
  let connected=false;
  let retry:ReturnType<typeof setTimeout>|undefined;
  let delay=2000;
  function cancelRetry(){
    if(retry!==undefined)clearTimeout(retry);
    retry=undefined;
  }
  async function refresh(){
    if(closed)return;
    if(busy){dirty=true;return;}
    busy=true;
    cancelRetry();
    let failed=false;
    try{failed=await read()===false;}
    catch{failed=true;}
    finally{
      busy=false;
      if(!failed)delay=2000;
      if(dirty&&!closed){dirty=false;void refresh();}
      else if(failed&&!closed){
        retry=setTimeout(()=>void refresh(),delay);
        delay=Math.min(delay*2,15000);
      }
    }
  }
  void refresh();
  const stop=listen(id,event=>{
    if(closed)return;
    if(event==='disconnected'||event==='unavailable'){
      connected=false;
      status(event==='disconnected');
      return;
    }
    if(event==='connected'){connected=true;status(false);}
    void refresh();
  });
  let ticks=0;
  const timer=setInterval(()=>{
    ticks++;
    if(retry===undefined&&(!connected||ticks%4===0))void refresh();
  },15000);
  return {refresh,stop(){
    if(closed)return;
    closed=true;
    stop();
    cancelRetry();
    clearInterval(timer);
  }};
}
