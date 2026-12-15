import type {createLiveChat} from './liveChat';
type Listen=ReturnType<typeof createLiveChat>;

export function syncConversation(listen:Listen,id:string,read:()=>Promise<void>,status:(retrying:boolean)=>void){
  let closed=false;
  let busy=false;
  let dirty=false;
  let connected=false;
  async function refresh(){
    if(closed)return;
    if(busy){dirty=true;return;}
    busy=true;
    try{await read();}
    finally{
      busy=false;
      if(dirty&&!closed){dirty=false;void refresh();}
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
    if(!connected||ticks%4===0)void refresh();
  },15000);
  return {refresh,stop(){
    if(closed)return;
    closed=true;
    stop();
    clearInterval(timer);
  }};
}
