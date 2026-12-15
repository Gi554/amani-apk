type Lifecycle={
  readonly currentState:string|null|undefined;
  addEventListener:(type:'change',listener:(state:string)=>void)=>{remove():void};
};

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
