type Reply = {status:number; data:unknown};
type Get = (path:string, signal?:AbortSignal) => Promise<Reply>;
type Post = (path:string, payload:unknown) => Promise<Reply>;
const root='/api/messaging/';
function uuid(value:unknown):string {
  if (typeof value!=='string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) {
    throw new Error('invalid-chat-id');
  }
  return value;
}
function rows({status,data}:Reply):unknown[] {
  const items=Array.isArray(data)?data:(data as {results?:unknown}|null)?.results;
  if (status!==200 || !Array.isArray(items)) throw new Error('chat-unavailable');
  return items;
}
function message(value:unknown,conversation:string) {
  const m=value as Record<string,unknown>|null;
  if (!m || m.conversation!==conversation || typeof m.created_at!=='string' ||
      typeof m.type!=='string') throw new Error('invalid-message');
  return {id:uuid(m.id),conversation,type:m.type,content:typeof m.content==='string'?m.content:'',
    senderId:typeof m.sender_id==='number'||typeof m.sender_id==='string'?String(m.sender_id):null,
    date:m.created_at,read:m.is_read===true};
}
const formats = new Map<string, ['IMAGE'|'VIDEO'|'AUDIO'|'FILE',string,number]>([
  ['image/jpeg',['IMAGE','jpg',5]], ['image/png',['IMAGE','png',5]],
  ['image/gif',['IMAGE','gif',5]], ['image/webp',['IMAGE','webp',5]],
  ['application/pdf',['FILE','pdf',10]], ['text/plain',['FILE','txt',10]],
  ['audio/mpeg',['AUDIO','mp3',10]], ['audio/mp4',['AUDIO','m4a',10]],
  ['audio/ogg',['AUDIO','ogg',10]], ['audio/webm',['AUDIO','webm',10]],
  ['audio/wav',['AUDIO','wav',10]], ['audio/x-wav',['AUDIO','wav',10]],
  ['video/mp4',['VIDEO','mp4',25]], ['video/webm',['VIDEO','webm',25]],
  ['video/quicktime',['VIDEO','mov',25]],
]);
export const attachmentTypes = [...formats.keys()];
export type SelectedFile = {uri:string;type:string;size:number};

export function describeAttachment({uri,type,size}:SelectedFile){
  const format=formats.get(type);
  if(!format || !/^content:\/\/[^/]+\/.+/.test(uri))throw Error('unsupported');
  const [kind,extension,limit]=format;
  if(!Number.isSafeInteger(size)||size<=0)throw Error('invalid-size');
  if(size>limit*1024*1024)throw Error('too-large-'+limit);
  return {kind,extension,part:{uri,type,name:'piece.'+extension}};
}

export function attachmentSummary(file:SelectedFile,name:string,id:string){
  const {kind,extension}=describeAttachment(file);
  return {id,kind,name:name.trim()||'piece.'+extension,size:file.size,
    previewUri:kind==='IMAGE'?file.uri:null};
}

function formFor(conversation:string,file:SelectedFile){
  const {kind,part}=describeAttachment(file);
  const form=new FormData();
  form.append('conversation',conversation);
  form.append('type',kind);
  // React Native streams the Android content URI as a file part.
  form.append('file',part as unknown as Blob);
  return {kind,form};
}

export function createMessaging(get:Get,post:Post) {
  async function conversations(signal?:AbortSignal) {
    const unique=new Map<string,unknown>();
    for(let page=1;page<=100;page++){
      if(signal?.aborted)throw Error('inbox-cancelled');
      // Only request local page numbers, never follow a URL from the response.
      const reply=await get(root+'conversations/'+(page===1?'':'?page='+page),signal);
      if(signal?.aborted)throw Error('inbox-cancelled');
      const before=unique.size;
      for(const item of rows(reply)){
        const id=uuid((item as {id?:unknown}|null)?.id);
        if(!unique.has(id))unique.set(id,item);
      }
      if(!(reply.data as {next?:unknown}).next)break;
      if(unique.size===before||page===100)throw Error('invalid-inbox-pages');
    }
    return [...unique.values()].map(value=>{
      const row=value as Record<string,unknown>|null;
      const participants=Array.isArray(row?.participants)?row.participants:[];
      const pro=row?.type==='PRIVATE'?participants.find(p=>['PROFESSIONAL','VOLUNTEER'].includes(p?.role)):null;
      const professional=pro?.id?String(pro.id):null;
      return {id:uuid(row?.id),group:row?.type==='GROUP',professional,name:typeof row?.name==='string'&&!row.name.includes('@')?row.name:'',
        unread:typeof row?.unread_count==='number'?row.unread_count:0,
        participants:participants.map(p=>({
          id:String(p?.id??''),name:typeof p?.profile?.display_name==='string'&&!p.profile.display_name.includes('@')?p.profile.display_name:'',
        }))};
    });
  }
  async function history(id:string,signal?:AbortSignal) {
    const reply=await get(root+'conversations/'+uuid(id)+'/messages/',signal);
    // Newest first from the server. Identity is the UUID, never the message content.
    const unique=new Map<string,ReturnType<typeof message>>();
    for(const item of rows(reply)){
      const parsed=message(item,id);
      const key=parsed.id.toLowerCase();
      if(!unique.has(key))unique.set(key,parsed);
    }
    return [...unique.values()].reverse();
  }
  const pending=new Set<string>();
  async function send(id:string,input:string|SelectedFile,expectedSender?:string) {
    const content=typeof input==='string'?input.trim():null;
    if (content==='') throw new Error('empty-message');
    const conversation=uuid(id);
    if (pending.has(id)) throw new Error('send-in-progress');
    pending.add(id);
    try {
      const upload=typeof input==='string'?null:formFor(conversation,input);
      const reply=await post(root+'messages/',upload?.form??{conversation,type:'TEXT',content});
      const data=reply.data as Record<string,unknown>|null;
      if (reply.status===403 && data?.code==='CHAT_LIMIT_REACHED') throw new Error('chat-limit-reached');
      if (reply.status!==201) throw new Error('send-failed');
      const saved=message(reply.data,id);
      if(content!==null&&(saved.type!=='TEXT'||saved.content.trim()!==content||
        (expectedSender!==undefined&&saved.senderId!==expectedSender)))throw Error('unconfirmed-text');
      if(upload && (saved.type!==upload.kind||typeof data?.file!=='string'||!data.file.trim()||
        (expectedSender!==undefined&&saved.senderId!==expectedSender)))throw Error('unconfirmed-file');
      return saved;
    } finally { pending.delete(id); }
  }
  async function quota(professional:string,signal?:AbortSignal){
    if(!/^[1-9]\d*$/.test(professional))throw Error('invalid-professional');
    const reply=await get(root+'chat-quota/?professional_user_id='+professional,signal);
    const q=reply.data as Record<string,unknown>|null;
    if(reply.status!==200||typeof q?.unlocked!=='boolean'||typeof q.limit!=='number'||
      typeof q.remaining!=='number'||!Number.isSafeInteger(q.limit)||!Number.isSafeInteger(q.remaining)||
      q.limit<0||q.remaining<0||q.remaining>q.limit)throw Error('quota-unavailable');
    return {limit:q.limit,remaining:q.remaining,unlocked:q.unlocked};
  }
  const reporting=new Set<string>();
  async function report(id:string,reason:string){
    const path=root+'messages/'+uuid(id)+'/report/';
    if(!reason.trim()||reporting.has(id))return false;
    reporting.add(id);
    try{
      const {status,data}=await post(path,{reason:reason.trim()});
      const receipt=(data as {report_id?:unknown}|null)?.report_id;
      return status===201&&typeof receipt==='number'&&Number.isSafeInteger(receipt)&&receipt>0;
    }finally{reporting.delete(id);}
  }
  return {conversations,history,send,quota,report};
}
