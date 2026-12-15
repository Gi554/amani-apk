import type {createMobileMoney} from './mobileMoney';
import type {createConsultations} from './consultations';
import type {createPaymentHistory} from './paymentHistory';
type Gateway=ReturnType<typeof createMobileMoney>;
type Appointment=Awaited<ReturnType<ReturnType<typeof createConsultations>['detail']>>;
type Price={price:string;currency:string};
export function paymentQuote(item:Appointment):Price|null{
  if(!item.paymentRequired||item.paymentStatus==='PAID'||!['REQUESTED','CONFIRMED'].includes(item.status)||
    !item.price||!/^\d+(\.0+)?$/.test(item.price)||!Number.isSafeInteger(Number(item.price))||
    Number(item.price)<=0||item.currency!=='XOF')return null;
  return {price:item.price,currency:item.currency};
}

function matchesQuote(amount:unknown,currency:unknown,quote:Price){
  return currency===quote.currency&&(typeof amount==='string'||typeof amount==='number')&&
    /^\d+(\.0+)?$/.test(String(amount))&&Number(amount)===Number(quote.price);
}
type Storage={
  getItemAsync:(key:string)=>Promise<string|null>;
  setItemAsync:(key:string,value:string)=>Promise<void>;
  deleteItemAsync:(key:string)=>Promise<void>;
};
export type Recovery={history:ReturnType<typeof createPaymentHistory>;store:Storage;environment:'test'|'production'};
export type Stage='form'|'pending'|'paid'|'unknown'|'changed'|'failed';
const active=new Set<string>();
export function createPaymentAttempt(item:Appointment,gateway:Gateway,
  agenda:Pick<ReturnType<typeof createConsultations>,'detail'>,{history,store,environment}:Recovery){
  let stage:Stage='form';
  let pending=false;
  let reference='';
  let recovered=false;
  const key='amani.'+environment+'.payment.v1.'+item.id;
  const quote=paymentQuote(item);

  async function finish(result:Awaited<ReturnType<Gateway['refresh']>>):Promise<Stage>{
    if(reference&&result.reference!==reference)return 'unknown';
    reference=result.reference;
    if(result.status==='PENDING')return 'pending';
    if(result.status==='FAILED'){
      await store.deleteItemAsync(key);
      return 'failed';
    }
    const live=await agenda.detail(item.id);
    if(live.id!==item.id||live.paymentStatus!=='PAID'||live.paymentRequired)return 'unknown';
    await store.deleteItemAsync(key);
    return 'paid';
  }

  // A call without input only reconciles. A lost initiation response must never trigger another POST to pay.
  async function run(input?:{network:Parameters<Gateway['initiate']>[1];phone:string}):Promise<Stage>{
    if(pending||active.has(key))throw Error('payment-in-progress');
    if(!quote||stage==='paid'||stage==='changed'||stage==='failed'||(input&&stage!=='form'))return stage;
    pending=true;active.add(key);
    let reserved=false;
    try{
      if(reference)return stage=await finish(await gateway.refresh(reference,item.id));
      const live=await agenda.detail(item.id);
      if(live.id!==item.id)return stage='unknown';
      if(live.paymentStatus==='PAID'&&!live.paymentRequired){
        await store.deleteItemAsync(key);
        return stage='paid';
      }
      const updated=paymentQuote(live);
      if(!updated||updated.price!==quote.price||updated.currency!==quote.currency||
        live.date!==item.date||live.mode!==item.mode)return stage='changed';
      const marker=await store.getItemAsync(key);
      if(marker!==null&&!/^\d+$/.test(marker))return stage='unknown';
      const rows=await history();
      if(rows.some(p=>p.purpose==='CONSULTATION'&&
        (p.consultation===undefined||(p.consultation===null&&p.status!=='FAILED'))))return stage='unknown';
      const payments=rows.filter(p=>p.consultation===item.id);
      const unresolved=payments.filter(p=>p.status!=='FAILED'||(marker!==null&&p.id>Number(marker)));
      if(unresolved.length){
        const row=unresolved[0];
        if(unresolved.length!==1||!row||row.purpose!=='CONSULTATION'||
          !matchesQuote(row.amount,row.currency,quote)||
          !['PENDING','FAILED','SUCCESS'].includes(row.status))return stage='unknown';
        recovered=true;
        reference=row.reference;
        return stage=await finish(await gateway.refresh(reference,item.id));
      }
      if(marker!==null)return stage='unknown';
      if(!input)return stage='form';
      // A high-water mark distinguishes older refusals from this attempt. No phone number is saved.
      await store.setItemAsync(key,String(payments.reduce((max,p)=>Math.max(max,p.id),0)));
      reserved=true;
      const result=await gateway.initiate(item.id,input.network,input.phone);
      const verified=result.quote
        ? matchesQuote(result.quote.amount,result.quote.currency,quote)
        : result.status==='PENDING';
      if(!verified){
        return stage='unknown';
      }
      return stage=await finish(result);
    }catch(e){
      if(reserved&&e instanceof Error&&e.message==='invalid-phone'){
        await store.deleteItemAsync(key);
        throw e;
      }
      return stage='unknown';
    }finally{pending=false;active.delete(key);}
  }
  return {run,recovered:()=>recovered};
}
