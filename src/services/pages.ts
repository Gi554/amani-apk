type Reply = {status:number;data:unknown};
type Read = (path:string,signal?:AbortSignal)=>Promise<Reply>;
type Write = (path:string,body:unknown)=>Promise<Reply>;
const root='/api/patients/me/journal-notes/';

function parse(item:unknown){
  const row=item as Record<string,unknown>|null;
  if(!row || typeof row.id!=='number' || typeof row.local_date!=='string' ||
    typeof row.content!=='string') throw new Error('invalid-page');
  return {id:row.id,title:typeof row.title==='string'?row.title:'',content:row.content,
    date:row.local_date,pinned:row.is_pinned===true};
}

export function createPages(get:Read,post:Write,patch:Write){
  async function list(signal?:AbortSignal){
    const {status,data}=await get(root,signal);
    const rows=Array.isArray(data)?data:(data as {results?:unknown}|null)?.results;
    if(status!==200||!Array.isArray(rows)) throw new Error('pages-unavailable');
    return rows.map(parse);
  }
  async function save(page:{title:string;content:string;pinned:boolean},id?:number){
    const payload={title:page.title.trim(),content:page.content.trim(),is_pinned:page.pinned};
    if(!payload.content || payload.title.length>120 || payload.content.length>5000) throw new Error('invalid-page');
    if(id!==undefined && (!Number.isSafeInteger(id)||id<1)) throw new Error('invalid-id');
    const reply=id===undefined?await post(root,payload):await patch(root+id+'/',payload);
    if(reply.status!==(id===undefined?201:200)) throw new Error('page-not-saved');
    const result=parse(reply.data);
    if(id!==undefined&&result.id!==id) throw new Error('wrong-page');
    return result;
  }
  return {list,save};
}
