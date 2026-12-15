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

type Invitation={groupId:number;conversationId:string};
export function createGroupDetail(get:Get){
  return async function detail(invitation:Invitation,signal?:AbortSignal){
    const {groupId,conversationId}=invitation;
    if(!Number.isSafeInteger(groupId)||groupId<1||!uuid.test(conversationId))throw Error('invalid-invitation');
    const {status,data}=await get('/api/support-groups/'+groupId+'/',signal);
    const row=data as Record<string,unknown>|null;
    const chat=row?.conversation as Record<string,unknown>|null;
    if(status!==200||row?.id!==groupId||row.is_archived!==false||chat?.id!==conversationId||
      chat.type!=='GROUP'||chat.deleted_at||typeof row.title!=='string'||typeof row.is_live!=='boolean'||
      typeof row.members_count!=='number'||typeof row.capacity!=='number')throw Error('group-unavailable');
    const participants=(Array.isArray(chat.participants)?chat.participants:[]).map(p=>{
      const name=p?.profile?.display_name;
      return {id:String(p?.id??''),name:typeof name==='string'&&!name.includes('@')?name:''};
    });
    return {participants,id:groupId,title:row.title,live:row.is_live,members:row.members_count,capacity:row.capacity,
      schedule:typeof row.schedule_label==='string'?row.schedule_label:'',
      languages:typeof row.languages==='string'?row.languages:''};
  };
}

export function createGroupExit(post:(path:string,body:unknown)=>Promise<Reply>){
  const pending=new Set<string>();
  return async function leave(id:string){
    if(!uuid.test(id)||pending.has(id))throw Error('invalid-group-exit');
    pending.add(id);
    try{
      const result=await post('/api/messaging/'+id+'/leave/',{});
      if(result.status!==200||typeof (result.data as {message?:unknown}|null)?.message!=='string')
        throw Error('unconfirmed-exit');
    }finally{pending.delete(id);}
  };
}
