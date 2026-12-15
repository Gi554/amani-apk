type Get=(path:string,signal?:AbortSignal)=>Promise<{status:number;data:unknown}>;
function payment(value:unknown){
  const p=value as Record<string,unknown>|null;
  const date=p?.paid_at??p?.created_at;
  if(!p||typeof p.id!=='number'||!Number.isSafeInteger(p.id)||p.id<1||
    typeof p.reference!=='string'||!p.reference.trim()||typeof p.status!=='string'||
    typeof p.purpose!=='string'||typeof date!=='string'||!Number.isFinite(Date.parse(date))||
    !/^\d+(\.\d+)?$/.test(String(p.amount)))throw Error('invalid-payment');
  return {id:p.id,date,reference:p.reference,purpose:p.purpose,status:p.status,amount:String(p.amount),
    consultation:p.consultation===null?null:typeof p.consultation==='number'&&Number.isSafeInteger(p.consultation)&&p.consultation>0?p.consultation:undefined,
    currency:typeof p.currency==='string'?p.currency:null,
    professionalName:typeof p.professional_name==='string'&&!p.professional_name.includes('@')?p.professional_name:null};
}

export function createPaymentHistory(get:Get){
  return async function history(signal?:AbortSignal){
    const records=new Map<number,ReturnType<typeof payment>>();
    const root='/api/me/payments/';
    for(let page=1;page<=100;page++){
      if(signal?.aborted)throw Error('cancelled');
      const {status,data}=await get(page===1?root:root+'?page='+page,signal);
      const result=data as {results?:unknown;next?:unknown}|null;
      const rows=Array.isArray(data)?data:result?.results;
      if(status!==200||!Array.isArray(rows))throw Error('history-unavailable');
      const before=records.size;
      for(const row of rows){
        const item=payment(row);
        records.set(item.id,item);
      }
      if(!result?.next)return [...records.values()];
      if(records.size===before)throw Error('repeated-page');
    }
    throw Error('history-incomplete');
  };
}
