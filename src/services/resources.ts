type Reply = {status:number; data:unknown};
type Get = (path:string, signal?:AbortSignal) => Promise<Reply>;
type Post = (path:string,body:unknown)=>Promise<Reply>;
function rows({status,data}:Reply):unknown[] {
  const list=Array.isArray(data)?data:(data as {results?:unknown}|null)?.results;
  if(status!==200 || !Array.isArray(list)) throw new Error('list-unavailable');
  return list;
}
const root='/api/contents/';
function published(value:unknown){
  const row=value as Record<string,unknown>|null;
  return row?.is_active===true&&row.is_published===true;
}
function resource(value:unknown){
  const row=value as Record<string,unknown>|null;
  if(!row || typeof row.id!=='number' || typeof row.title!=='string' ||
    typeof row.content_type!=='string') throw new Error('invalid-resource');
  valid(row.id);
  return {id:row.id,title:row.title,kind:row.content_type,
    description:typeof row.description==='string'?row.description:'',
    url:typeof row.url==='string' && row.url.startsWith('https://')?row.url:null,
    file:typeof row.file==='string'&&row.file?row.file:typeof row.file_url==='string'?row.file_url:null};
}
function valid(id:number){
  if(!Number.isSafeInteger(id)||id<1) throw new Error('invalid-resource-id');
}
export function createResources(get:Get,post:Post){
  const busy=new Set<number>();
  async function list(signal?:AbortSignal){
    const result=rows(await get(root,signal));
    if(signal?.aborted)throw Error('cancelled');
    const hidden=new Set(result.filter(row=>!published(row)).map(row=>(row as {id?:unknown}|null)?.id));
    const visible=new Map<number,ReturnType<typeof resource>>();
    for(const row of result){
      if(!published(row))continue;
      const item=resource(row);
      if(!hidden.has(item.id))visible.set(item.id,item);
    }
    return [...visible.values()];
  }
  async function detail(id:number,signal?:AbortSignal){
    valid(id);
    const reply=await get(root+id+'/',signal);
    if(signal?.aborted||reply.status!==200||!published(reply.data)) throw new Error('resource-unavailable');
    const item=resource(reply.data);
    if(item.id!==id) throw new Error('wrong-resource');
    return item;
  }
  async function confirm(item:ReturnType<typeof resource>,signal:AbortSignal){
    if(signal.aborted)throw Error('cancelled');
    const current=await detail(item.id,signal);
    if(signal.aborted)throw Error('cancelled');
    if(current.kind!==item.kind||current.file!==item.file||current.url!==item.url||
      current.title!==item.title||current.description!==item.description)throw Error('resource-changed');
  }
  async function favorites(visible:readonly number[],signal?:AbortSignal){
    const items=rows(await get('/api/favorites/',signal));
    if(signal?.aborted)throw Error('cancelled');
    const allowed=new Set(visible);
    const matches=new Set<number>();
    for(const value of items){
      const content=(value as {content?:unknown}|null)?.content;
      const id=typeof content==='number'?content:(content as {id?:unknown}|null)?.id;
      if(typeof id!=='number'||!allowed.has(id))continue;
      if(content&&typeof content==='object'&&('is_active' in content||'is_published' in content)&&!published(content))continue;
      matches.add(id);
    }
    return [...matches];
  }
  async function toggle(id:number,signal?:AbortSignal){
    valid(id);
    if(busy.has(id)) throw new Error('favorite-in-progress');
    busy.add(id);
    try{
      await detail(id,signal);
      if(signal?.aborted)throw Error('cancelled');
      const reply=await post('/api/favorites/toggle/',{content_id:id});
      const flag=(reply.data as {is_favorite?:unknown}|null)?.is_favorite;
      if(![200,201].includes(reply.status)||typeof flag!=='boolean') throw new Error('refresh-favorites');
      return flag;
    }finally{busy.delete(id);}
  }
  return {list,detail,confirm,favorites,toggle};
}
