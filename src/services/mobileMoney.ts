type Reply = {status:number; data:unknown};
type Post = (path:string, payload:unknown) => Promise<Reply>;
type Network = 'mtn' | 'moov' | 'celtiis_bj';
const safeRef = (v:unknown):v is string => typeof v==='string' && /^[A-Za-z0-9_-]+$/.test(v);

function result(reply:Reply, expected?:string) {
  if (reply.status===409) throw new Error('already-paid');
  if (reply.status!==200 && reply.status!==202) throw new Error('check-payment-history');
  const data=reply.data as Record<string,unknown>|null;
  if (!data || !safeRef(data.reference) || (expected && data.reference!==expected)) {
    throw new Error('check-payment-history');
  }
  const status=data.status==='SUCCESS' || data.status==='FAILED' ? data.status : 'PENDING';
  return {reference:data.reference,status} as const;
}
const unanswered=()=>new Error('check-payment-history',{cause:'unanswered'});
// The API selects the payment provider and its real environment. This flag only
// exposes the preview UI after the test backend has been confirmed as sandbox.
export function previewMobileMoney(origin:string,androidPackage:string,post:Post,flag='sandbox'){
  if(androidPackage!=='com.gi554.amani.preview'||origin!=='https://api-test.amanibj.com'||flag!=='sandbox'){
    return undefined;
  }
  return createMobileMoney(post);
}

function mobileNumber(input:string){
    const phone=input.trim().replace(/[\s.()-]/g,'').replace(/^(?:\+|00)?229(?=01\d{8}$)/,'');
    if (!/^01\d{8}$/.test(phone)) throw new Error('invalid-phone');
    return phone;
}
export function createMobileMoney(post:Post) {
  const busy=new Set<number>();
  async function initiate(id:number,network:Network,input:string) {
    const phone=mobileNumber(input);
    if (!Number.isSafeInteger(id) || id<=0 || !['mtn','moov','celtiis_bj'].includes(network)) {
      throw new Error('invalid-payment');
    }
    if (busy.has(id)) throw new Error('payment-in-progress');
    busy.add(id);
    try {
      const reply=await post('/api/consultations/'+id+'/pay/', {
        payment_network:network,payment_phone:phone,
      }).catch(()=>{throw unanswered();});
      // The server refuses these before it creates any transaction.
      if([400,401,403,404].includes(reply.status))throw new Error('payment-refused');
      if(reply.status===429||reply.status>=500)throw unanswered();
      const parsed=result(reply);
      const data=reply.data as Record<string,unknown>;
      if('consultation' in data&&data.consultation!==id)throw Error('check-payment-history');
      // A pre-existing pending transaction may return only its reference and status.
      const priced='amount' in data||'currency' in data;
      return {...parsed,quote:priced?{amount:data.amount,currency:data.currency}:null};
    } finally { busy.delete(id); }
  }
  async function unlock(professional:number,network:Network,input:string){
    if(!Number.isSafeInteger(professional)||professional<=0||!['mtn','moov','celtiis_bj'].includes(network)){
      throw Error('invalid-payment');
    }
    const phone=mobileNumber(input);
    const reply=await post('/api/messaging/chat-unlock/',{
      professional_user_id:professional,payment_network:network,payment_phone:phone
    });
    const data=reply.data as Record<string,unknown>|null;
    if(reply.status===200&&data?.unlocked===true)return {status:'SUCCESS',reference:null} as const;
    if(reply.status!==202||!safeRef(data?.payment_reference))throw Error('check-payment-history');
    return result({status:202,data:{reference:data.payment_reference,status:data.payment_status}});
  }
  async function refresh(reference:string,consultation?:number|null) {
    if (!safeRef(reference)) throw new Error('invalid-reference');
    const response=await post('/api/payments/'+reference+'/refresh/',{});
    if(consultation!==undefined&&(response.data as {consultation?:unknown}|null)?.consultation!==consultation)
      throw Error('check-payment-history');
    return result(response,reference);
  }
  return {initiate,refresh,unlock};
}
