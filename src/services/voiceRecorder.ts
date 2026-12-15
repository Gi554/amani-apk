import type {SelectedFile} from './messaging';

export type VoiceFile = SelectedFile & {durationMs:number};
export type VoiceState =
  | {phase:'idle'|'permission'|'recording'|'finishing'|'sending'}
  | {phase:'ready';clip:VoiceFile}
  | {phase:'error';reason:'permission'|'capture'|'unconfirmed'};

export interface VoiceDevice {
  begin(id:string):Promise<void>;
  finish(id:string):Promise<{uri:string;size:number;durationMs:number}>;
  discard(id:string):Promise<void>;
}

export const voiceLimitMs=300_000;
let sequence=0;

export function createVoiceRecorder(
  device:VoiceDevice,
  permission:()=>Promise<boolean>,
  contentUri:(path:string)=>Promise<string>,
  notify:(state:VoiceState)=>void,
){
  let current:string|undefined;
  let state:VoiceState={phase:'idle'};
  let timer:ReturnType<typeof setTimeout>|undefined;
  function update(next:VoiceState){
    state=next;
    notify(next);
  }
  async function release(id:string){
    try{await device.discard(id);}catch{/* Native cleanup also runs on destruction and next recording. */}
  }
  async function end(id:string,next:VoiceState){
    if(current!==id)return;
    clearTimeout(timer);
    current=undefined;
    update(next);
    await release(id);
  }
  async function start(){
    if(current)return;
    const id=String(++sequence);
    current=id;
    update({phase:'permission'});
    try{
      const allowed=await permission();
      if(current!==id)return;
      if(!allowed)return end(id,{phase:'error',reason:'permission'});
      await device.begin(id);
      if(current!==id)return release(id);
      update({phase:'recording'});
      timer=setTimeout(()=>{if(current===id)void finish();},voiceLimitMs);
    }catch{await end(id,{phase:'error',reason:'capture'});}
  }
  async function finish(){
    const id=current;
    if(!id||state.phase!=='recording')return;
    clearTimeout(timer);
    update({phase:'finishing'});
    try{
      const file=await device.finish(id);
      if(current!==id)return;
      if(!Number.isSafeInteger(file.size)||file.size<1||file.size>10*1024*1024||
        !Number.isFinite(file.durationMs)||file.durationMs<=0)throw Error();
      const uri=await contentUri(file.uri);
      if(!uri.startsWith('content://'))throw Error();
      if(current===id)update({phase:'ready',clip:{uri,size:file.size,durationMs:file.durationMs,type:'audio/mp4'}});
    }catch{await end(id,{phase:'error',reason:'capture'});}
  }
  async function sendConfirmed(send:(clip:SelectedFile)=>Promise<boolean>){
    const id=current;
    if(!id||state.phase!=='ready')return false;
    const {uri,type,size}=state.clip;
    update({phase:'sending'});
    let sent=false;
    try{sent=await send({uri,type,size});}catch{/* No automatic replay. */}
    await end(id,sent?{phase:'idle'}:{phase:'error',reason:'unconfirmed'});
    return sent;
  }
  async function cancel(){
    if(state.phase==='sending')return;
    if(current)await end(current,{phase:'idle'});
    else if(state.phase==='error')update({phase:'idle'});
  }
  return {start,finish,cancel,sendConfirmed};
}
