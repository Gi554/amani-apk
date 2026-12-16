import type {createConnections} from './connections';
import type {createMessaging} from './messaging';
import type {createMobileMoney} from './mobileMoney';
import type {createPaymentHistory} from './paymentHistory';

type Store={
  getItemAsync:(key:string)=>Promise<string|null>;
  setItemAsync:(key:string,value:string)=>Promise<void>;
  deleteItemAsync:(key:string)=>Promise<void>;
};
type Gateway=ReturnType<typeof createMobileMoney>;
export type UnlockInput={network:Parameters<Gateway['unlock']>[1];phone:string};
export type UnlockState='ready'|'open'|'help'|'changed'|'pending'|'unknown'|'failed'|'invalid';
const active=new Set<string>();
const valid=(id:string)=>/^[1-9]\d*$/.test(id)&&Number.isSafeInteger(Number(id));
export const spiritualPrice='1000';

// Only the preview gateway may supply this flow. Never infer the recipient from a display name.
export function createUnlockAttempt(user:string,professional:string,connection:number,
  api:Pick<ReturnType<typeof createMessaging>,'quota'>,
  links:Pick<ReturnType<typeof createConnections>,'continuation'>,
  gateway:Gateway,history:ReturnType<typeof createPaymentHistory>,store:Store){
  const key='amani.test.unlock.v1.'+user+'.'+professional;
  async function run(signal:AbortSignal,input?:UnlockInput):Promise<UnlockState>{
    if(!valid(user)||!valid(professional)||user===professional||!Number.isSafeInteger(connection)||connection<1)return 'changed';
    if(active.has(key))return 'unknown';
    active.add(key);
    try{
      const marker=await store.getItemAsync(key);
      if(signal.aborted)return 'unknown';
      const link=await links.continuation(professional,signal);
      if(link==='help')return 'help';
      if(!link||typeof link!=='object'||link.kind!=='spiritual'||link.connection!==connection)return 'changed';
      const quota=await api.quota(professional,signal);
      if(signal.aborted)return 'unknown';
      if(quota.unlocked||quota.remaining>0){
        if(quota.unlocked&&marker!==null)await store.deleteItemAsync(key);
        return 'open';
      }
      if(marker!==null){
        if(!marker.startsWith('ref:'))return 'unknown';
        const ref=marker.slice(4);
        const result=await gateway.refresh(ref,null);
        if(result.status==='PENDING')return 'pending';
        if(result.status==='FAILED'){
          await store.deleteItemAsync(key);
          return 'failed';
        }
        const confirmed=await api.quota(professional,signal);
        if(!confirmed.unlocked)return 'unknown';
        await store.deleteItemAsync(key);
        return 'open';
      }
      // History has no recipient id. Never attribute someone else's pending payment to this chat.
      const rows=await history(signal);
      if(signal.aborted||rows.some(p=>p.purpose==='CHAT_UNLOCK'&&!['FAILED','SUCCESS'].includes(p.status)))return 'unknown';
      if(!input)return 'ready';
      const fresh=await links.continuation(professional,signal);
      if(fresh==='help')return 'help';
      if(typeof fresh!=='object'||fresh.kind!=='spiritual'||fresh.connection!==connection)return 'changed';
      const finalQuota=await api.quota(professional,signal);
      if(finalQuota.unlocked||finalQuota.remaining>0)return 'open';
      if(signal.aborted)return 'unknown';
      await store.setItemAsync(key,'sending');
      if(signal.aborted){await store.deleteItemAsync(key);return 'unknown';}
      const result=await gateway.unlock(Number(professional),input.network,input.phone);
      if(result.reference)await store.setItemAsync(key,'ref:'+result.reference);
      if(result.status==='PENDING')return 'pending';
      if(result.status==='FAILED'){
        await store.deleteItemAsync(key);
        return 'failed';
      }
      if(!(await api.quota(professional,signal)).unlocked)return 'unknown';
      await store.deleteItemAsync(key);
      return 'open';
    }catch(error){
      if(error instanceof Error&&error.message==='invalid-phone'){
        try{await store.deleteItemAsync(key);return 'invalid';}catch{return 'unknown';}
      }
      return 'unknown';
    }finally{active.delete(key);}
  }
  return {run};
}
