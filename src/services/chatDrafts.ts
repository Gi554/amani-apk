type Store={
  getItemAsync(key:string):Promise<string|null>;
  setItemAsync(key:string,value:string):Promise<void>;
  deleteItemAsync(key:string):Promise<void>;
};
type Draft={text:string;at:number;uncertain?:boolean};
const ttl=24*60*60*1000;
const valid=(d:Draft,now:number)=>typeof d?.text==='string'&&!!d.text.trim()&&
  Number.isSafeInteger(d.at)&&d.at<=now&&now-d.at<ttl;

export function createChatDrafts(save?:(value:string|null)=>void,raw?:string|null){
  let owner='';
  const values=new Map<string,Draft>();
  function prune(){
    const now=Date.now();
    for(const [id,d] of values)if(!valid(d,now))values.delete(id);
  }
  function persist(){
    prune();
    save?.(values.size?JSON.stringify({owner,rows:[...values]}):null);
  }
  if(raw){
    try{
      const data=JSON.parse(raw);
      if(typeof data.owner!=='string'||!data.owner||!Array.isArray(data.rows))throw Error();
      owner=data.owner;
      for(const [id,d] of data.rows){
        if(typeof id==='string'&&id&&valid(d,Date.now()))values.set(id,{text:d.text,at:d.at,uncertain:d.uncertain===true||undefined});
      }
      if(data.rows.length!==values.size||!values.size)persist();
    }catch{values.clear();owner='';persist();}
  }
  return {
    select(user:string){
      if(owner!==user&&values.size){values.clear();persist();}
      owner=user;
    },
    read(user:string,id:string){
      if(!user||user!==owner)return '';
      const d=values.get(id);
      if(d&&!valid(d,Date.now())){values.delete(id);persist();return '';}
      return d?.text??'';
    },
    write(user:string,id:string,text:string){
      if(!user||user!==owner||!id)return;
      if(text.trim()){
        if(values.get(id)?.text===text)return;
        const previous=values.get(id);
        const uncertain=previous?.text.trim()===text.trim()?previous.uncertain:undefined;
        values.set(id,{text,at:Date.now(),uncertain});
      }else if(!values.delete(id))return;
      persist();
    },
    async prepare(user:string,id:string,text:string,confirm:()=>Promise<boolean>,
      flush:()=>Promise<void>,active:()=>boolean){
      const draft=values.get(id);
      const matches=()=>!!user&&owner===user&&values.get(id)===draft&&active();
      if(!draft||!valid(draft,Date.now())||draft.text.trim()!==text.trim()||!matches())return false;
      if(draft.uncertain&&(!await confirm()||!matches()))return false;
      const previous=draft.uncertain;
      draft.uncertain=true;
      persist();
      await flush();
      if(matches())return true;
      if(values.get(id)===draft){draft.uncertain=previous;persist();}
      return false;
    },
    refused(user:string,id:string,text:string){
      const d=values.get(id);
      if(user&&user===owner&&d?.uncertain&&d.text.trim()===text.trim()){
        delete d.uncertain;persist();
      }
    },
    sent(user:string,id:string,text:string){
      if(user&&user===owner&&values.get(id)?.text.trim()===text.trim()){
        values.delete(id);persist();
      }
    },
    forget(id:string){if(values.delete(id))persist();}
  };
}

// Serialize secure storage operations. A retired inbox cannot save into a new session.
export function createDraftVault(store:Store,environment:'test'|'production',warn:()=>void){
  const key='amani.'+environment+'.chat.drafts.v1';
  let generation=0;
  let revision=0;
  let queue=Promise.resolve();
  let current=createChatDrafts();
  let warned=false;
  function enqueue(task:()=>Promise<void>){
    queue=queue.then(task).catch(()=>{
      if(!warned){warned=true;warn();}
    });
    return queue;
  }
  async function clear(){
    try{await store.deleteItemAsync(key);}
    catch{await store.setItemAsync(key,'');}
  }
  function begin(restore:boolean){
    const epoch=++generation;
    current.select('');
    warned=false;
    const save=(value:string|null)=>{
      if(epoch!==generation)return;
      const version=++revision;
      void enqueue(async()=>{
        if(epoch!==generation||version!==revision)return;
        if(!value)return clear();
        try{await store.setItemAsync(key,value);}
        catch{await clear();throw Error('draft-unavailable');}
      });
    };
    current=createChatDrafts(save);
    return enqueue(async()=>{
      if(!restore)return clear();
      const raw=await store.getItemAsync(key);
      if(epoch===generation)current=createChatDrafts(save,raw);
    });
  }
  return {current:()=>current,restore:()=>begin(true),reset:()=>begin(false),flush:()=>queue};
}
