type Position={playing:boolean;position:number;duration:number};
export type PlaybackDevice={
  prepare:(token:string,bytes:Uint8Array)=>Promise<void>;
  control:(token:string,action:string,ms:number)=>Promise<Position>;
  stop:(token:string)=>Promise<void>;
};
export type Track={id:string;status:'loading'|'paused'|'playing';position:number;duration:number|null;error?:string};
export type LoadSound=(id:string,signal:AbortSignal)=>Promise<{mime:string;bytes:Uint8Array}>;
let serial=0;
export function createPlayback(device:PlaybackDevice,notify:(state:Track|null)=>void){
  type Session={id:string;token:string;controller:AbortController;playing:boolean;busy:boolean};
  let current:Session|undefined;
  function release(session:Session){
    session.controller.abort();
    void device.stop(session.token).catch(()=>{});
  }
  function stop(){
    if(current)release(current);
    current=undefined;
    notify(null);
  }
  function fail(session:Session){
    if(current!==session)return;
    current=undefined;
    release(session);
    notify({id:session.id,status:'paused',position:0,duration:null,error:'Lecture impossible. Touchez pour réessayer.'});
  }
  async function control(session:Session,action:string,seconds=0){
    if(current!==session||session.busy||!Number.isFinite(seconds))return;
    session.busy=true;
    try{
      const info=await device.control(session.token,action,Math.max(0,Math.round(seconds*1000)));
      if(current!==session)return;
      session.playing=info.playing;
      notify({id:session.id,status:info.playing?'playing':'paused',position:info.position/1000,duration:info.duration/1000});
    }catch{fail(session);}
    finally{session.busy=false;}
  }
  async function toggle(id:string,load:LoadSound){
    if(current?.id===id)return control(current,current.playing?'pause':'play');
    if(current)release(current);
    const session:Session={id,token:String(++serial),controller:new AbortController(),playing:false,busy:true};
    current=session;
    notify({id,status:'loading',position:0,duration:null});
    const timer=setTimeout(()=>fail(session),45000);
    try{
      const {bytes,mime}=await load(id,session.controller.signal);
      if(current!==session)return;
      if(!mime.startsWith('audio/')||!bytes.length||bytes.length>32*1024*1024)throw Error();
      await device.prepare(session.token,bytes);
      if(current!==session){release(session);return;}
      session.busy=false;
      await control(session,'play');
    }catch{fail(session);}
    finally{clearTimeout(timer);}
  }
  return {stop,toggle,
    tick(){if(current?.playing)return control(current,'sample');},
    seek(id:string,seconds:number){if(current?.id===id)return control(current,'seek',seconds);}
  };
}
