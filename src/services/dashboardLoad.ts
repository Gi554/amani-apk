export function needsOverview(route:string){
  return route==='today'||route==='journal'||route==='day'||route==='check'||route==='saved';
}

// Keep the list while editing a page, but never fetch the whole notebook for a blank editor.
export function pageLoad(route:string,cached:boolean){
  if(route==='write')return 'keep';
  if(route!=='pages')return 'release';
  return cached?'keep':'fetch';
}

export function loadPages<T>(list:(signal:AbortSignal)=>Promise<T[]>,show:(items:T[])=>void,fail:()=>void){
  const c=new AbortController();
  void list(c.signal).then(items=>{
    if(!c.signal.aborted)show(items);
  }).catch(()=>{if(!c.signal.aborted)fail();});
  return ()=>c.abort();
}
