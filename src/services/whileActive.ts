type Lifecycle={
  readonly currentState:string|null|undefined;
  addEventListener:(type:'change',listener:(state:string)=>void)=>{remove():void};
};

// A visibility change ends all reads in that window, including responses already in flight.
export function readWindows(app:Lifecycle,show:(signal:AbortSignal)=>void){
  return whileActive(app,()=>{
    const controller=new AbortController();
    show(controller.signal);
    return ()=>controller.abort();
  });
}

export function onWindowEnd(window:AbortSignal,stop:()=>void){
  if(window.aborted){stop();return;}
  window.addEventListener('abort',stop,{once:true});
  return ()=>{
    window.removeEventListener('abort',stop);
    if(!window.aborted)stop();
  };
}

// Each foreground period owns its timers, requests and subscriptions.
export function whileActive(app:Lifecycle,start:()=>()=>void){
  let stop:(()=>void)|undefined;
  let disposed=false;
  function update(state:string|null|undefined){
    if(disposed)return;
    if(state==='active'){
      if(!stop)stop=start();
    }else{
      stop?.();
      stop=undefined;
    }
  }
  const sub=app.addEventListener('change',update);
  update(app.currentState);
  return ()=>{
    if(disposed)return;
    disposed=true;
    sub.remove();
    stop?.();
    stop=undefined;
  };
}
