type Destination={
  choose:()=>Promise<string|null>;
  create:(folder:string)=>Promise<string>;
  write:(uri:string)=>Promise<void>;
};

// The Android picker may resume its promise before the app has been unlocked.
export function createExportGate(foreground:()=>boolean){
  let unlocked=false;
  const waiting=new Set<()=>void>();
  function allow(value:boolean){
    unlocked=value;
    if(value)for(const resume of waiting)resume();
  }
  function available(){return unlocked&&foreground();}
  function ready(signal:AbortSignal){
    if(signal.aborted||available())return Promise.resolve();
    return new Promise<void>(resolve=>{
      const timer=setTimeout(finish,90000);
      function finish(){
        clearTimeout(timer);
        waiting.delete(finish);
        signal.removeEventListener('abort',finish);
        resolve();
      }
      waiting.add(finish);
      signal.addEventListener('abort',finish);
    });
  }
  async function save(destination:Destination,signal:AbortSignal){
    if(signal.aborted||!available())return false;
    const folder=await destination.choose();
    if(!folder)return false;
    await ready(signal);
    if(signal.aborted||!available())return false;
    const uri=await destination.create(folder);
    await ready(signal);
    if(signal.aborted||!available())return false;
    await destination.write(uri);
    return true;
  }
  return {allow,save};
}
