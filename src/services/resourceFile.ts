import deployment from '../../deployment.cjs';
type Download=(url:string,options:RequestInit)=>Promise<Response>;

export function hostedResource(link:string|null){
  if(!link)return false;
  try{
    const url=new URL(link);
    return url.origin===deployment.apiOrigin&&!url.username&&!url.password&&
      /^\/(api\/)?media\//.test(url.pathname);
  }catch{return false;}
}

async function fetchFile(link:string,signal:AbortSignal,download:Download,document:boolean){
  if(!hostedResource(link)||signal.aborted)throw Error('invalid-url');
  const reply=await download(link,{credentials:'omit',redirect:'error',signal});
  if(reply.status!==200||reply.redirected||signal.aborted)throw Error('unavailable');
  const mime=reply.headers.get('content-type')?.split(';')[0]?.toLowerCase().trim()??'';
  const accepted=document?['application/pdf','text/plain','text/markdown'].includes(mime):/^audio\/(mpeg|mp4|ogg|webm|x-m4a|aac|wav|x-wav|flac)$/.test(mime);
  if(!accepted)throw Error('unsupported');
  const max=(document?(mime==='application/pdf'?12:1):32)*1024*1024;
  if(Number(reply.headers.get('content-length'))>max)throw Error('too-large');
  const bytes=new Uint8Array(await reply.arrayBuffer());
  if(signal.aborted||!bytes.length||bytes.length>max)throw Error('invalid-size');
  return {bytes,mime};
}

export function loadResourceFile(link:string,signal:AbortSignal,download:Download=fetch){
  return fetchFile(link,signal,download,false);
}

export async function loadDocument(link:string,signal:AbortSignal,download:Download=fetch){
  const {bytes,mime}=await fetchFile(link,signal,download,true);
  if(mime==='application/pdf'){
    if(String.fromCharCode(...bytes.slice(0,5))!=='%PDF-')throw Error('invalid-pdf');
    return {kind:'pdf' as const,bytes};
  }
  const text=new TextDecoder().decode(bytes);
  if(text.includes('\0'))throw Error('invalid-text');
  return {kind:'text' as const,text};
}
