// Bound by the integration to one authenticated account and installation.
// The server must revoke that binding on logout or session revocation.
export type PushRegistry={
  enabled:(signal:AbortSignal)=>Promise<boolean>;
  link:(token:string,signal:AbortSignal)=>Promise<void>;
  unlink:(signal:AbortSignal)=>Promise<void>;
};
export type PushDevice={
  channels:()=>Promise<void>;
  permission:(prompt:boolean)=>Promise<boolean>;
  token:()=>Promise<string>;
  listen:(replace:(token:string)=>void)=>()=>void;
  clear:()=>Promise<void>;
};
export type PushState='off'|'on'|'busy'|'denied'|'unknown';

export function pushRegistration(registry:PushRegistry,device:PushDevice,show:(s:PushState)=>void){
  const controller=new AbortController();
  const {signal}=controller;
  let stop:(()=>void)|undefined;
  let last:string|undefined;
  let busy=false;
  let checkAgain=false;
  let generation=0;
  let removalUnconfirmed=false;
  function detach(){
    generation++;
    const unsubscribe=stop;
    stop=undefined;last=undefined;pending=undefined;
    unsubscribe?.();
  }
  async function disable(){
    detach();
    removalUnconfirmed=true;
    try{await registry.unlink(signal);}
    finally{if(!signal.aborted)await device.clear();}
    removalUnconfirmed=false;
  }
  let pending:string|undefined;
  function check(){
    if(signal.aborted)throw Error('session-ended');
  }
  async function link(value:string){
    check();
    if(!value.trim())throw Error('invalid-device');
    if(value===last)return;
    await registry.link(value,signal);
    check();
    last=value;
  }
  function rotate(value:string){
    if(signal.aborted||!stop||last===value)return;
    if(busy){pending=value;return;}
    void run(async()=>{await link(value);return 'on';});
  }
  async function run(action:()=>Promise<PushState>){
    if(signal.aborted||busy)return;
    busy=true;
    show('busy');
    try{
      const next=await action();
      if(!signal.aborted)show(next);
    }catch{
      detach();
      if(!signal.aborted)show('unknown');
    }
    finally{
      busy=false;
      const value=pending;
      pending=undefined;
      if(checkAgain){
        checkAgain=false;
        // Read the current token only after rechecking permission.
        if(stop)void recheck();
      }else if(value)rotate(value);
    }
  }
  async function enable(prompt:boolean):Promise<PushState>{
    check();
    await device.channels();
    check();
    const granted=await device.permission(prompt);
    check();
    if(!granted){
      if(!prompt||stop)await disable();
      return 'denied';
    }
    if(!stop){
      const active=++generation;
      stop=device.listen(value=>{if(active===generation)rotate(value);});
    }
    await link(await device.token());
    return 'on';
  }
  async function recheck(){
    if(signal.aborted)return;
    if(busy){checkAgain=true;return;}
    if(!stop||removalUnconfirmed)return;
    await run(async()=>{
      const granted=await device.permission(false);
      check();
      if(!granted){await disable();return 'denied';}
      await link(await device.token());
      return 'on';
    });
  }
  return {
    recheck,
    restore:()=>run(async()=>{
      if(removalUnconfirmed)return 'unknown';
      if(await registry.enabled(signal))return enable(false);
      detach();
      return 'off';
    }),
    change:(enabled:boolean)=>run(async()=>{
      if(enabled)return removalUnconfirmed?'unknown':enable(true);
      await disable();
      return 'off';
    }),
    dispose(){controller.abort();detach();}
  };
}
