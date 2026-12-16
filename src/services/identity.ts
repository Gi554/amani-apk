type Reply={status:number;data:unknown};
type Values={firstName:string;lastName:string;pseudonym:string;usePseudonym:boolean};
function parse(data:unknown){
  const p=data as Record<string,unknown>|null;
  if(!p||typeof p.id!=='number'||!Number.isSafeInteger(p.id)||p.id<=0||
    typeof p.first_name!=='string'||typeof p.last_name!=='string'||
    typeof p.use_pseudonym!=='boolean'||typeof p.pseudonym!=='string')throw Error('invalid-identity');
  return {id:p.id,firstName:p.first_name,lastName:p.last_name,
    pseudonym:p.pseudonym,usePseudonym:p.use_pseudonym};
}
export function createIdentity(get:(path:string,signal?:AbortSignal)=>Promise<Reply>,
  patch:(path:string,body:unknown)=>Promise<Reply>){
  async function load(signal?:AbortSignal){
    const reply=await get('/api/patients/me/',signal);
    if(reply.status!==200)throw Error('identity-unavailable');
    return parse(reply.data);
  }
  async function save(initial:ReturnType<typeof parse>,values:Values){
    const first=values.firstName.trim(),last=values.lastName.trim();
    const alias=values.pseudonym.trim();
    if(first.length<2||last.length<2||(values.usePseudonym&&(!alias||alias.length>30)))throw Error('invalid-name');
    const changes:Record<string,string|boolean>={};
    if(first!==initial.firstName)changes.first_name=first;
    if(last!==initial.lastName)changes.last_name=last;
    if(values.usePseudonym!==initial.usePseudonym)changes.use_pseudonym=values.usePseudonym;
    if(values.usePseudonym&&initial.pseudonym!==alias)changes.pseudonym=alias;
    if(!Object.keys(changes).length)return;
    const reply=await patch('/api/patients/'+initial.id+'/update/',changes);
    if(reply.status!==200)throw Error('identity-not-saved');
    const saved=parse((reply.data as {patient?:unknown}|null)?.patient);
    if(saved.id!==initial.id||saved.usePseudonym!==values.usePseudonym||
      saved.firstName!==first||saved.lastName!==last||
      (values.usePseudonym&&saved.pseudonym!==alias))throw Error('identity-not-confirmed');
  }
  // Sends the drawing only. The name and the pseudonym are never part of this request.
  async function saveAvatar(avatarId:string){
    if(!/^[a-z_]{1,50}$/.test(avatarId))throw Error('invalid-avatar');
    const {id}=await load();
    const reply=await patch('/api/patients/'+id+'/update/',{avatar_preset_id:avatarId});
    if(reply.status!==200)throw Error('avatar-not-saved');
    const saved=(reply.data as {patient?:Record<string,unknown>|null}|null)?.patient;
    if(saved?.id!==id||saved.avatar_preset_id!==avatarId)throw Error('avatar-not-confirmed');
  }
  return {load,save,saveAvatar};
}
