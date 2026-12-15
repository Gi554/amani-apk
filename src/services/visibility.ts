type Patch=(path:string,body:unknown)=>Promise<{status:number;data:unknown}>;
export type RecordType='day'|'result';

export function createVisibility(patch:Patch){
  const pending=new Set<string>();
  return async function setVisibility(kind:RecordType,id:number,shared:boolean){
    if(!Number.isSafeInteger(id)||id<=0||typeof shared!=='boolean')throw Error('invalid-selection');
    const path='/api/patients/me/'+(kind==='day'?'emotional-entries/'+id+'/':'psychological-results/'+id+'/visibility/');
    if(pending.has(path))throw Error('in-progress');
    pending.add(path);
    const visibility=shared?'SHARED_WITH_PRO':'PRIVATE';
    try{
      const {status,data}=await patch(path,{visibility});
      const saved=data as {visibility?:unknown;id?:unknown}|null;
      if(status!==200||saved?.id!==id||saved.visibility!==visibility)throw Error('unconfirmed-visibility');
      return visibility;
    }finally{pending.delete(path);}
  };
}
