type Reply = {status:number; data:unknown};
type Get = (path:string, signal?:AbortSignal) => Promise<Reply>;
type Post = (path:string,body:unknown)=>Promise<Reply>;
const root='/api/patients/distress/';
function route(id:number){
  if(!Number.isSafeInteger(id)||id<=0) throw new Error('invalid-alert');
  return root+id+'/';
}
function parse(reply:Reply,expected?:number){
  if(reply.status===503){
    const body=reply.data as {error?:unknown;emergency_contacts?:unknown}|null;
    if(expected===undefined&&typeof body?.error==='string'&&body.error.startsWith("Aucun accompagnant n'est disponible")&&Array.isArray(body.emergency_contacts))
      return {state:'unavailable'} as const;
    throw Error('alert-unconfirmed');
  }
  if(reply.status!==200 && reply.status!==201) throw new Error('alert-unconfirmed');
  const data=reply.data as Record<string,unknown>|null;
  if(typeof data?.alert_id!=='number'||!Number.isSafeInteger(data.alert_id)||data.alert_id<=0||
     (expected!==undefined && expected!==data.alert_id)||
     (data.status!=='PENDING'&&data.status!=='ACKNOWLEDGED')) throw new Error('alert-unconfirmed');
  const name=(data.professional as {display_name?:unknown}|null)?.display_name;
  return {state:data.status,id:data.alert_id,name:typeof name==='string'?name:null,
    escalations:typeof data.escalation_count==='number'?data.escalation_count:null} as const;
}
/** No automatic triggers, escalations, retries or unverified emergency numbers. */
export function createDistress(get:Get,post:Post){
  let sending=false;
  async function send(confirmed:boolean,id?:number){
    if(confirmed!==true) throw new Error('confirmation-required');
    if(sending) throw new Error('alert-in-progress');
    const path=id===undefined?root:route(id)+'escalate/';
    sending=true;
    try {
      const reply=await post(path,{}).catch(()=>{throw new Error('alert-unconfirmed');});
      return parse(reply,id);
    }finally{sending=false;}
  }
  return {
    request:(confirmed:boolean)=>send(confirmed),
    follow:async(id:number,signal?:AbortSignal)=>parse(await get(route(id),signal),id),
    escalate:(id:number,confirmed:boolean)=>{route(id);return send(confirmed,id);},
  };
}
