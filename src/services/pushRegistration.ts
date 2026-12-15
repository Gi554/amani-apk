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
    }catch{if(!signal.aborted)show('unknown');}
    finally{
      busy=false;
      const value=pending;
      pending=undefined;
      if(value)rotate(value);
    }
  }
  async function enable(prompt:boolean):Promise<PushState>{
    check();
    await device.channels();
    check();
    const granted=await device.permission(prompt);
    check();
    if(!granted)return 'denied';
    stop??=device.listen(rotate);
    await link(await device.token());
    return 'on';
  }
  return {
    restore:()=>run(async()=>await registry.enabled(signal)?enable(false):'off'),
    change:(enabled:boolean)=>run(async()=>{
      if(enabled)return enable(true);
      stop?.();stop=undefined;last=undefined;
      try{await registry.unlink(signal);}
      finally{if(!signal.aborted)await device.clear();}
      return 'off';
    }),
    dispose(){controller.abort();stop?.();stop=undefined;}
  };
}
