type Download=(url:string,options:RequestInit)=>Promise<Response>;

export function hostedResource(link:string|null){
  if(!link)return false;
  try{
    const url=new URL(link);
    return url.origin==='https://api-test.amanibj.com'&&!url.username&&!url.password&&
      /^\/(api\/)?media\//.test(url.pathname);
  }catch{return false;}
}

export async function loadResourceFile(link:string,signal:AbortSignal,download:Download=fetch){
  if(!hostedResource(link)||signal.aborted)throw Error('invalid-url');
  const reply=await download(link,{credentials:'omit',redirect:'error',signal});
  if(reply.status!==200||reply.redirected||signal.aborted)throw Error('unavailable');
  const mime=reply.headers.get('content-type')?.split(';')[0]?.toLowerCase().trim()??'';
  const accepted=/^audio\/(mpeg|mp4|ogg|webm|x-m4a|aac|wav|x-wav|flac)$/.test(mime);
  if(!accepted)throw Error('unsupported');
  const max=32*1024*1024;
  if(Number(reply.headers.get('content-length'))>max)throw Error('too-large');
  const bytes=new Uint8Array(await reply.arrayBuffer());
  if(signal.aborted||!bytes.length||bytes.length>max)throw Error('invalid-size');
  return {bytes,mime};
}
