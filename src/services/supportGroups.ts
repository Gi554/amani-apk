type Reply = {status:number; data:unknown};
type Get = (path:string, signal?:AbortSignal) => Promise<Reply>;
type Notice = {kind:string;groupId:number|null;conversationId:string|null};
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

/** A previous start notice is not proof of an ongoing live session. */
export function createSupportGroups(get:Get){
  return async function invited(notices:readonly Notice[],signal?:AbortSignal){
    const ids=new Map<string,number>();
    for(const n of notices){
      if(n.kind==='SUPPORT_GROUP_SESSION_STARTED' && n.conversationId && uuid.test(n.conversationId)
        && n.groupId!==null && Number.isSafeInteger(n.groupId) && n.groupId>0){
        ids.set(n.conversationId,n.groupId);
      }
    }
    if(!ids.size) return [];
    const {status,data}=await get('/api/messaging/conversations/',signal);
    const items=Array.isArray(data)?data:(data as {results?:unknown}|null)?.results;
    if(status!==200 || !Array.isArray(items)) throw new Error('groups-unavailable');
    return items.flatMap((item:Record<string,unknown>)=>{
      if(item?.type!=='GROUP' || item.deleted_at || typeof item.id!=='string') return [];
      const groupId=ids.get(item.id);
      if(!groupId) return [];
      return [{groupId,conversationId:item.id,name:typeof item.name==='string'?item.name:''}];
    });
  };
}
