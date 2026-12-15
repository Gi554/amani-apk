type Reply = {status:number; data:unknown};
type Get = (path:string, signal?:AbortSignal) => Promise<Reply>;
type Post = (path:string,body:unknown)=>Promise<Reply>;
function rows({status,data}:Reply):unknown[] {
  const list=Array.isArray(data)?data:(data as {results?:unknown}|null)?.results;
  if(status!==200 || !Array.isArray(list)) throw new Error('list-unavailable');
  return list;
}
const root='/api/contents/';
function resource(value:unknown){
  const row=value as Record<string,unknown>|null;
  if(!row || typeof row.id!=='number' || typeof row.title!=='string' ||
    typeof row.content_type!=='string') throw new Error('invalid-resource');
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
  async function list(signal?:AbortSignal){return rows(await get(root,signal)).map(resource);}
  async function detail(id:number,signal?:AbortSignal){
    valid(id);
    const reply=await get(root+id+'/',signal);
    if(reply.status!==200) throw new Error('resource-unavailable');
    const item=resource(reply.data);
    if(item.id!==id) throw new Error('wrong-resource');
    return item;
  }
  async function favorites(signal?:AbortSignal){
    const items=rows(await get('/api/favorites/',signal));
    return items.map(value=>{
      const content=(value as {content?:unknown}|null)?.content;
      const id=typeof content==='number'?content:(content as {id?:unknown}|null)?.id;
      if(typeof id!=='number') throw new Error('invalid-favorite');
      valid(id);
      return id;
    });
  }
  async function toggle(id:number){
    valid(id);
    if(busy.has(id)) throw new Error('favorite-in-progress');
    busy.add(id);
    try{
      const reply=await post('/api/favorites/toggle/',{content_id:id});
      const flag=(reply.data as {is_favorite?:unknown}|null)?.is_favorite;
      if(![200,201].includes(reply.status)||typeof flag!=='boolean') throw new Error('refresh-favorites');
      return flag;
    }finally{busy.delete(id);}
  }
  return {list,detail,favorites,toggle};
}
