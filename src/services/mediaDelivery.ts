import type {SelectedFile} from './messaging';

// One instance per conversation. Keep only unresolved local identities in memory.
export function createMediaDelivery(){
  const uncertain=new Set<string>();
  let revision=0;
  let busy=false;
  function interrupt(){revision++;}
  function ticket(){
    const version=revision;
    return ()=>version===revision;
  }
  async function deliver<T>(file:SelectedFile,active:()=>boolean,confirm:()=>Promise<boolean>,post:()=>Promise<T>){
    if(busy||!active())return null;
    const valid=ticket();
    const key=JSON.stringify([file.uri,file.type,file.size]);
    busy=true;
    try{
      if(uncertain.has(key)&&!await confirm())return null;
      if(!valid()||!active())return null;
      try{
        const result=await post();
        uncertain.delete(key);
        return result;
      }catch(error){
        if(!(error instanceof Error&&error.message==='chat-limit-reached'))uncertain.add(key);
        throw error;
      }
    }finally{busy=false;}
  }
  return {deliver,interrupt,ticket};
}
