import type {ClaimValues,ClaimResult} from '../screens/account';

type Post=(path:string,body:unknown)=>Promise<{status:number;data:unknown}>;
export const claimName='Utilisateur Amani';

export function createPaymentClaim(post:Post){
  let busy=false;
  return async function submit(reference:string,values:ClaimValues):Promise<ClaimResult>{
    const email=values.email.trim(),message=values.message.trim(),subject=values.reason.trim();
    if(busy||!reference.trim()||values.reference!==reference||/[\r\n]/.test(reference+subject)||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||Array.from(message).length<10||
      message.length>2000||subject.length<3)return 'failed';
    busy=true;
    try{
      const result=await post('/api/contact/',{name:claimName,email,subject,
        message:'Référence du paiement : '+reference+'\n\n'+message});
      const data=result.data as {id?:unknown;error?:unknown}|null;
      if(result.status===201&&typeof data?.id==='number'&&Number.isSafeInteger(data.id)&&data.id>0)return 'sent';
      if(result.status===502&&typeof data?.error==='string'&&
        data.error.startsWith('Votre message a ete enregistre, mais'))return 'recorded';
      return 'failed';
    }catch{return 'failed';}
    finally{busy=false;}
  };
}
