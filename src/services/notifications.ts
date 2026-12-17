import {listPages} from './listPages.ts';
type Reply = {status:number; data:unknown};
type Get = (path:string, signal?:AbortSignal) => Promise<Reply>;
type Post = (path:string,body:unknown)=>Promise<Reply>;

const root='/api/notifications/';
function parse(value:unknown) {
  const n=value as Record<string,unknown>|null;
  if(!n || typeof n.id!=='number' || !Number.isSafeInteger(n.id) ||
      typeof n.notification_type!=='string' || typeof n.is_read!=='boolean') throw new Error('invalid-notification');
  const payload=n.data as Record<string,unknown>|null;
  return {id:n.id,kind:n.notification_type,read:n.is_read,
    title:typeof n.title==='string'?n.title:'',message:typeof n.message==='string'?n.message:'',
    createdAt:typeof n.created_at==='string'?n.created_at:null,
    conversationId:typeof payload?.conversation_id==='string'?payload.conversation_id:null,
    groupId:typeof payload?.support_group_id==='number'?payload.support_group_id:null};
}
export function createNotifications(get:Get,post:Post){
  async function list(signal?:AbortSignal){
    const unique=new Map<number,ReturnType<typeof parse>>();
    for(const row of await listPages(get,root,signal)){
      const item=parse(row);
      if(!unique.has(item.id))unique.set(item.id,item);
    }
    return [...unique.values()];
  }
  async function markRead(id:number){
    if(!Number.isSafeInteger(id)||id<=0) throw new Error('invalid-id');
    const reply=await post(root+id+'/mark_read/',{});
    if(reply.status!==200) throw new Error('mark-failed');
    const n=parse(reply.data);
    if(n.id!==id || !n.read) throw new Error('mark-failed');
    return n;
  }
  async function markAllRead(){
    const {status,data}=await post(root+'mark_all_read/',{});
    const count=(data as {updated?:unknown}|null)?.updated;
    if(status!==200 || typeof count!=='number') throw new Error('mark-failed');
    return count;
  }
  return {list,markRead,markAllRead};
}
