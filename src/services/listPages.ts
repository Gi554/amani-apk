type Get = (path:string, signal?:AbortSignal) => Promise<{status:number;data:unknown}>;

// Keep every row until the caller has reconciled visibility across pages.
export async function listPages(get:Get,root:string,signal?:AbortSignal){
  const items:unknown[]=[];
  for(let page=1;page<=100;page++){
    if(signal?.aborted)throw Error('cancelled');
    const {status,data}=await get(page===1?root:root+'?page='+page,signal);
    if(signal?.aborted)throw Error('cancelled');
    const envelope=data as {results?:unknown;next?:unknown}|null;
    const rows=Array.isArray(data)?data:envelope?.results;
    if(status!==200||!Array.isArray(rows))throw Error('list-unavailable');
    for(const row of rows)items.push(row);
    const next=envelope?.next;
    if(next==null)return items;
    // Only use next as a page number hint. Never request a server-supplied URL.
    if(!rows.length||typeof next!=='string'||next.split('#')[0]?.match(/[?&]page=(\d+)(?:&|$)/)?.[1]!==String(page+1))
      throw Error('invalid-list-page');
  }
  throw Error('invalid-list-page');
}
