export function resourceLink(item:{file:string|null;url:string|null}){
  for(const raw of [item.file,item.url]){
    if(!raw||/[\\\s]/.test(raw))continue;
    try{
      const link=/^\/media\//.test(raw)?new URL(raw,'https://api-test.amanibj.com'):new URL(raw);
      if(link.protocol==='https:'&&!link.username&&!link.password)return link.href;
    }catch{continue;}
  }
  return null;
}
