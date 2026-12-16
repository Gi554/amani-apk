type Reply={status:number;data:unknown};
type Get=(path:string,signal?:AbortSignal)=>Promise<Reply>;
type Post=(path:string,body:unknown)=>Promise<Reply>;
const root='/api/connections/';
const valid=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>0;
const linked=['ACCEPTED','SYSTEM_LINKED','EMERGENCY'];
function parse(value:unknown){
  const row=value as Record<string,unknown>|null;
  const pro=row?.professional_detail as Record<string,unknown>|null;
  if(!valid(row?.id)||!valid(row.professional_id)||typeof row.status!=='string'||
    typeof row.is_active!=='boolean'||typeof row.created_at!=='string'||
    !Number.isFinite(Date.parse(row.created_at)))throw Error('invalid-request');
  const name=[pro?.first_name,pro?.last_name].filter(v=>typeof v==='string'&&!v.includes('@')).join(' ').trim();
  return {id:row.id,professional:row.professional_id,user:valid(pro?.user_id)?pro.user_id:null,
    name:name||'Spécialiste',photoUrl:null,status:row.status,active:row.is_active,
    role:pro?.role,chatMode:pro?.chat_mode,
    slug:typeof pro?.slug==='string'&&/^[a-zA-Z0-9_-]+$/.test(pro.slug)&&pro.public_profile_enabled!==false?pro.slug:null,
    date:new Date(row.created_at).toLocaleDateString('fr-FR',{day:'numeric',month:'long'})};
}
async function pages(get:Get,path:string,signal?:AbortSignal){
  const all:unknown[]=[];
  for(let n=1;n<=100;n++){
    const {status,data}=await get(path+(n===1?'':'?page='+n),signal);
    const page=data as {next?:unknown;results?:unknown}|null;
    const rows=Array.isArray(data)?data:page?.results;
    if(status!==200||!Array.isArray(rows))throw Error('list-unavailable');
    all.push(...rows);
    if(!page?.next)return all;
    if(!rows.length)break;
  }
  throw Error('invalid-pages');
}
type Item=ReturnType<typeof parse>;
export function createConnections(get:Get,post:Post){
  const pending=new Set<string>();
  async function once<T>(key:string,action:()=>Promise<T>){
    if(pending.has(key))throw Error('busy');
    pending.add(key);
    try{return await action();}finally{pending.delete(key);}
  }
  async function list(signal?:AbortSignal){return (await pages(get,root,signal)).map(parse);}
  async function request(slug:string){
    if(!/^[\w-]+$/.test(slug))throw Error('invalid-profile');
    return once(slug,async()=>{
      const {status,data}=await get('/api/pro/profiles/'+slug+'/');
      const profile=data as {slug?:unknown;id?:unknown}|null;
      if(status!==200||profile?.slug!==slug||!valid(profile.id))throw Error('wrong-profile');
      const previous=(await list()).find(item=>item.professional===profile.id&&item.active);
      if(previous)return previous;
      const reply=await post(root,{professional:profile.id});
      const item=parse(reply.data);
      if(reply.status!==201||item.professional!==profile.id||item.status!=='PENDING')throw Error('request-failed');
      return item;
    });
  }
  async function change(item:Item,action:'cancel'|'close'){
    if(!valid(item.id)||!item.active||(action==='cancel'?item.status!=='PENDING':
      action!=='close'||!linked.includes(item.status)))throw Error('invalid-action');
    return once(String(item.id),async()=>{
      const reply=await post(root+item.id+'/'+action+'/',{});
      if(reply.status!==200)throw Error('change-failed');
      const result=parse(reply.data);
      if(result.id!==item.id||result.active||result.status!==(action==='cancel'?'CANCELLED':'CLOSED'))
        throw Error('change-unconfirmed');
      return result;
    });
  }
  async function discussion(item:Item,me:string){
    const other=item.user;
    if(!item.active||!linked.includes(item.status)||!valid(other)||!/^\d+$/.test(me)||me===String(other))
      throw Error('not-linked');
    return once(String(item.id),async()=>{
      const path='/api/messaging/conversations/';
      function match(value:unknown){
        const row=value as Record<string,unknown>|null;
        if(row?.type!=='PRIVATE'||row.deleted_at||typeof row.id!=='string'||
          !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(row.id)||!Array.isArray(row.participants))return;
        const ids=row.participants.map(p=>String(p?.id));
        if(ids.length===2&&ids.includes(me)&&ids.includes(String(other)))return row.id;
      }
      const existing=(await pages(get,path)).map(match).find(Boolean);
      if(existing)return existing;
      const reply=await post(path,{type:'PRIVATE',participant_ids:[other]});
      const created=match(reply.data);
      if(reply.status!==201||!created)throw Error('chat-not-confirmed');
      return created;
    });
  }
  async function hasActiveLink(signal?:AbortSignal){
    return (await list(signal)).some(item=>item.active && linked.includes(item.status));
  }
  async function continuation(user:string,signal?:AbortSignal){
    if(!/^[1-9]\d*$/.test(user))return 'unknown';
    const links=(await list(signal)).filter(item=>item.active&&String(item.user)===user);
    if(links.some(item=>item.status==='EMERGENCY'))return 'help';
    const link=links[0];
    if(links.length===1&&link&&['ACCEPTED','SYSTEM_LINKED'].includes(link.status)){
      if(link.role==='PROFESSIONAL'&&link.slug)return {kind:'consultation',slug:link.slug} as const;
      if(link.role==='VOLUNTEER'&&link.chatMode==='FREE')return 'free';
      if(link.role==='VOLUNTEER'&&link.chatMode==='FREEMIUM'){
        return {kind:'spiritual',connection:link.id,name:link.name} as const;
      }
      return 'directory';
    }
    return 'unknown';
  }
  return {list,request,change,discussion,hasActiveLink,continuation};
}
