type Subscribe=(notify:()=>void)=>()=>void;

// One foreground session. Read through the authenticated REST API, even after reconnect.
export function syncNotices<T>(subscribe:Subscribe,read:(signal:AbortSignal)=>Promise<T>,
  display:(items:T)=>void,failed:()=>void,writing:()=>boolean){
  let closed=false,dirty=false;
  let current:AbortController|undefined;
  let timer:ReturnType<typeof setTimeout>|undefined;
  function schedule(){
    if(closed)return;
    dirty=true;
    if(current||timer!==undefined||writing())return;
    timer=setTimeout(()=>{timer=undefined;void refresh();},200);
  }
  async function refresh(){
    if(closed||writing()){dirty=true;return;}
    dirty=false;
    const controller=new AbortController();
    current=controller;
    try{
      const items=await read(controller.signal);
      if(!controller.signal.aborted)display(items);
    }catch{
      if(!controller.signal.aborted)failed();
    }finally{
      if(current===controller){
        current=undefined;
        if(dirty)schedule();
      }
    }
  }
  const unsubscribe=subscribe(schedule);
  void refresh();
  return {
    beforeWrite(){
      if(current){current.abort();current=undefined;dirty=true;}
    },
    afterWrite(){if(dirty)schedule();},
    stop(){
      closed=true;
      unsubscribe();
      clearTimeout(timer);
      current?.abort();
    }
  };
}
