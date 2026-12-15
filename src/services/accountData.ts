type Reply={status:number;data:unknown};
type Read=(path:string,signal?:AbortSignal)=>Promise<Reply>;
type Write=(path:string,body:unknown)=>Promise<Reply>;

export function createAccountData(get:Read,post:Write){
  let busy=false;
  async function exclusive<T>(job:()=>Promise<T>){
    if(busy)throw Error('busy');
    busy=true;
    try{return await job();}finally{busy=false;}
  }
  async function copy(save:(contents:string)=>Promise<boolean>,signal?:AbortSignal){
    return exclusive(async()=>{
      const {status,data}=await get('/api/me/data-export/',signal);
      const record=data as {export?:{plateforme?:unknown};compte?:unknown;journal?:unknown}|null;
      if(status!==200||record?.export?.plateforme!=='AMANI'||!record.compte||!Array.isArray(record.journal)||
        signal?.aborted)throw Error('invalid-export');
      return save(JSON.stringify(data,null,2));
    });
  }
  async function erase(password:string){
    return exclusive(async()=>{
      if(!password)return 'wrong-password' as const;
      const {status,data}=await post('/api/me/delete-account/',{password});
      if(status===400)return 'wrong-password' as const;
      const message=(data as {message?:unknown}|null)?.message;
      if(status!==200||typeof message!=='string'||!message.trim()||Object.keys(data as object).length!==1){
        throw Error('unconfirmed');
      }
      return 'deleted' as const;
    });
  }
  return {copy,erase};
}
