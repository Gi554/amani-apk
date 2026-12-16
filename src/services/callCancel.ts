type Reply={status:number;data:unknown};
type Get=(path:string,signal?:AbortSignal)=>Promise<Reply>;
type Socket=Pick<WebSocket,'onopen'|'onmessage'|'onclose'|'onerror'|'close'|'send'>;

/**
 * Stops an unanswered call without closing its appointment: the REST `end_call` action would
 * mark the visit as completed. Resolves only once the server has confirmed.
 */
export function createCallCancel(get:Get,origin:string,connect:(url:string)=>Socket=url=>new WebSocket(url)){
  const base=new URL(origin);
  if(base.protocol!=='https:')throw Error('invalid-origin');
  return async function cancel(id:string){
    if(!/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(id))throw Error('invalid-call-id');
    const {status,data}=await get('/api/ws-ticket/');
    const ticket=(data as {ticket?:unknown}|null)?.ticket;
    if(status!==200||typeof ticket!=='string'||!ticket)throw Error('cancel-unconfirmed');
    await new Promise<void>((resolve,reject)=>{
      const ws=connect('wss://'+base.host+'/ws/call/'+id+'/?ticket='+encodeURIComponent(ticket));
      let done=false;
      function finish(confirmed:boolean){
        if(done)return;
        done=true;
        clearTimeout(deadline);
        try{ws.close();}catch{/* The transport may already be gone. */}
        if(confirmed)resolve();
        else reject(Error('cancel-unconfirmed'));
      }
      const deadline=setTimeout(()=>finish(false),10000);
      ws.onopen=()=>{
        try{ws.send(JSON.stringify({type:'call.ended',duration:0}));}catch{finish(false);}
      };
      ws.onmessage=event=>{
        try{if(JSON.parse(String(event.data))?.type==='call.ended')finish(true);}catch{/* Not a frame of ours. */}
      };
      ws.onerror=()=>finish(false);
      ws.onclose=()=>finish(false);
    });
  };
}
