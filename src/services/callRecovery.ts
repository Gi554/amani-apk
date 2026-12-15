/** Give WebRTC time to recover without extending the deadline on duplicate events. */
export function callRecovery(interrupt:()=>void){
  let timer:ReturnType<typeof setTimeout>|undefined;
  let stopped=false;
  function clear(){
    clearTimeout(timer);
    timer=undefined;
  }
  function stop(){
    stopped=true;
    clear();
  }
  function state(value:string){
    if(stopped)return;
    if(value==='connected')clear();
    else if(value==='disconnected'&&timer===undefined){
      timer=setTimeout(()=>{
        stop();
        interrupt();
      },20000);
    }
  }
  return {state,stop};
}
