// General medical emergencies only. Source checked 2026-12-18:
// https://www.sante.gouv.bj/article/numeros-durgence/numeros-durgence-sanitaires
export const publicContacts=[{label:'Au Bénin uniquement · SAMU (urgences médicales)',number:'112'}] as const;

export function publicDialer(number:string,open:(uri:string)=>Promise<unknown>,unavailable:()=>void){
  const contact=publicContacts.find(item=>item.number===number);
  if(!contact)return;
  return async()=>{
    try{await open('tel:'+contact.number);}
    catch{unavailable();}
  };
}
