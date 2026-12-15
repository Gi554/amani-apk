import type {createMobileMoney} from './mobileMoney';
import type {createConsultations} from './consultations';
type Gateway=ReturnType<typeof createMobileMoney>;
type Appointment=Awaited<ReturnType<ReturnType<typeof createConsultations>['detail']>>;
type Price={price:string;currency:string};
export function paymentQuote(item:Appointment):Price|null{
  if(!item.paymentRequired||item.paymentStatus==='PAID'||!['REQUESTED','CONFIRMED'].includes(item.status)||
    !item.price||!/^\d+(\.0+)?$/.test(item.price)||!Number.isSafeInteger(Number(item.price))||
    Number(item.price)<=0||item.currency!=='XOF')return null;
  return {price:item.price,currency:item.currency};
}

export type Stage='form'|'pending'|'paid'|'unknown'|'changed'|'failed';
export function createPaymentAttempt(item:Appointment,gateway:Gateway,agenda:Pick<ReturnType<typeof createConsultations>,'detail'>){
  let stage:Stage='form';
  let pending=false;
  let reference='';
  const quote=paymentQuote(item);
  async function run(input?:{network:Parameters<Gateway['initiate']>[1];phone:string}):Promise<Stage>{
    if(pending)throw Error('payment-in-progress');
    if(!quote||(input?stage!=='form':stage!=='pending'))return stage;
    pending=true;
    try{
      if(input){
        const live=await agenda.detail(item.id);
        const updated=paymentQuote(live);
        if(live.id!==item.id||!updated||updated.price!==quote.price||updated.currency!==quote.currency||
          live.date!==item.date||live.mode!==item.mode)return stage='changed';
      }
      const result=input?await gateway.initiate(item.id,input.network,input.phone):
        await gateway.refresh(reference,item.id);
      if(!input&&result.reference!==reference)return stage='unknown';
      reference=result.reference;
      if(result.status==='PENDING')return stage='pending';
      if(result.status==='FAILED')return stage='failed';
      const live=await agenda.detail(item.id);
      return stage=live.id===item.id&&live.paymentStatus==='PAID'&&!live.paymentRequired?'paid':'unknown';
    }catch(e){
      if(input&&e instanceof Error&&e.message==='invalid-phone')throw e;
      return stage=input?'unknown':'pending';
    }finally{pending=false;}
  }
  return {run};
}
