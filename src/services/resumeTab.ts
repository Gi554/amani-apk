type Storage={
  getItemAsync(key:string):Promise<string|null>;
  setItemAsync(key:string,value:string):Promise<void>;
  deleteItemAsync(key:string):Promise<void>;
};
type Tab='today'|'breathe'|'talk'|'journal';

function safeTab(route:unknown,locked:boolean):Tab{
  if(route==='breathe')return route;
  if(locked&&(route==='talk'||route==='journal'))return route;
  return 'today';
}

// Store only a tab, never a stack, a conversation ID, a form or an action.
export function createResumeTab(storage:Storage,environment:'test'|'production'){
  const key='amani.'+environment+'.resume.tab.v1';
  let queue=Promise.resolve();
  let generation=0;
  function save(tab:Tab){
    queue=queue.then(async()=>{
      if(tab!=='today')await storage.setItemAsync(key,tab);
      else await storage.deleteItemAsync(key);
    }).catch(async()=>{
      try{await storage.setItemAsync(key,'today');}catch{/* Optional preference. */}
    });
    return queue;
  }
  return {
    reset(){generation++;return save('today');},
    track(){
      const epoch=generation;
      return (route:string,locked:boolean)=>{
        if(epoch===generation)return save(safeTab(route,locked));
      };
    },
    async restore(locked:boolean):Promise<Tab>{
      const epoch=generation;
      await queue;
      try{
        const tab=await storage.getItemAsync(key);
        return epoch===generation?safeTab(tab,locked):'today';
      }catch{return 'today';}
    }
  };
}
