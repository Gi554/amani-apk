type Reply = {status:number; data:unknown};
type Get = (path:string, signal?:AbortSignal) => Promise<Reply>;
type Events = 'connected'|'disconnected'|'message.created'|'message.read'|'chat.limit_reached'|'unavailable';
type Socket = Pick<WebSocket,'onopen'|'onmessage'|'onclose'|'onerror'|'close'>;
type Connect = (url:string)=>Socket;
type PatientEvents={wake:()=>void;notice:()=>void;acknowledged:(id:number)=>void;inbox:()=>void};

/** REST remains the source of truth. Refresh history on connection or a message event. */
function createFeed(get:Get,origin:string,connect:Connect=url=>new WebSocket(url)){
  const base=new URL(origin);
  if(base.protocol!=='https:' || base.username || base.password || base.pathname!=='/' ||
     base.search || base.hash) throw new Error('invalid-origin');
  return function subscribe(id:string|null,notify:(event:Events)=>void,patient?:PatientEvents){
    if(id!==null&&!/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(id)) throw new Error('invalid-conversation');
    let stopped=false;
    let failures=0;
    let socket:Socket|undefined;
    let timer:ReturnType<typeof setTimeout>|undefined;
    let deadline:ReturnType<typeof setTimeout>|undefined;
    const controller=new AbortController();
    function retry(){
      if(stopped) return;
      failures=Math.min(failures+1,6);
      timer=setTimeout(open,Math.min(30000,1000*2**(failures-1)));
      notify('disconnected');
    }
    async function open(){
      if(stopped) return;
      try{
        const {status,data}=await get('/api/ws-ticket/',controller.signal);
        if(stopped) return;
        const ticket=(data as {ticket?:unknown}|null)?.ticket;
        if(status===401||status===403||status===404){notify('unavailable');return;}
        if(status!==200 || typeof ticket!=='string' || !ticket){retry();return;}
        const path=id===null?'/ws/notifications/':'/ws/chat/'+id+'/';
        const ws=connect('wss://'+base.host+path+'?ticket='+encodeURIComponent(ticket));
        socket=ws;
        // Some network transitions never deliver a close event.
        function expire(){
          if(stopped||socket!==ws)return;
          socket=undefined;
          try{ws.close();}catch{/* The transport may already be gone. */}
          retry();
        }
        deadline=setTimeout(expire,15000);
        ws.onopen=()=>{
          if(stopped||socket!==ws)return;
          clearTimeout(deadline);
          failures=0;
          notify('connected');
        };
        ws.onmessage=event=>{
          if(stopped || socket!==ws || typeof event.data!=='string') return;
          let frame;
          try{frame=JSON.parse(event.data);}catch{return;}
          if(id===null){
            if(frame?.type==='notification.created')patient?.notice();
            if((frame?.type==='message.received'||frame?.type==='message.read')&&
              typeof frame.conversation_id==='string'&&/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(frame.conversation_id)){
              patient?.inbox();
            }
            if(frame?.type==='distress.acknowledged'&&Number.isSafeInteger(frame.alert_id)&&frame.alert_id>0){
              patient?.acknowledged(frame.alert_id);
            }
            if(frame?.type==='call.incoming'||frame?.type==='call.ended')patient?.wake();
            return;
          }
          if(frame?.type==='message.created' && frame.message?.conversation===id) notify('message.created');
          if(frame?.type==='message.read' && (!frame.conversation || frame.conversation===id)) notify('message.read');
          if(frame?.type==='chat.limit_reached') notify('chat.limit_reached');
        };
        ws.onerror=()=>{
          if(stopped||socket!==ws)return;
          clearTimeout(deadline);
          // Give onclose a chance to report an explicit access refusal.
          deadline=setTimeout(expire,1000);
        };
        ws.onclose=event=>{
          if(stopped || socket!==ws) return;
          clearTimeout(deadline);
          socket=undefined;
          if([1000,1008,4401,4403].includes(event.code)){notify('unavailable');return;}
          retry();
        };
      }catch{retry();}
    }
    void open();
    return ()=>{
      if(stopped) return;
      stopped=true;
      controller.abort();
      clearTimeout(timer);
      clearTimeout(deadline);
      socket?.close();
      socket=undefined;
    };
  };
}

export function createLiveChat(get:Get,origin:string,connect?:Connect){
  const subscribe=createFeed(get,origin,connect);
  return (id:string,notify:(event:Events)=>void)=>subscribe(id,notify);
}

export function createCallEvents(get:Get,origin:string,connect?:Connect){
  const subscribe=createFeed(get,origin,connect);
  // Share the authenticated call socket. No server-supplied text reaches the UI here.
  const listeners=new Set<()=>void>();
  function refresh(){listeners.forEach(fn=>fn());}
  function onNotice(fn:()=>void){
    listeners.add(fn);
    return ()=>{listeners.delete(fn);};
  }
  const alerts=new Set<(id:number)=>void>();
  function onAcknowledged(fn:(id:number)=>void){
    alerts.add(fn);
    return ()=>{alerts.delete(fn);};
  }
  const threads=new Set<()=>void>();
  function inbox(){threads.forEach(fn=>fn());}
  function onInbox(fn:()=>void){
    threads.add(fn);
    return ()=>{threads.delete(fn);};
  }
  function listen(wake:()=>void){
    return subscribe(null,event=>{
      if(event==='connected'){wake();refresh();inbox();}
    },{wake,notice:refresh,inbox,acknowledged:id=>alerts.forEach(fn=>fn(id))});
  }
  return Object.assign(listen,{onNotice,onAcknowledged,onInbox});
}
