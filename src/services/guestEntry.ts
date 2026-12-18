type Store={
  getItemAsync:(key:string)=>Promise<string|null>;
  setItemAsync:(key:string,value:string)=>Promise<void>;
};

// Device preference only. No answers, profile identifiers or timestamps.
export function guestMemory(store:Store,environment:'test'|'production'){
  const key='amani.'+environment+'.orientation.seen.v1';
  let seen=false;
  return {
    async read(){
      if(!seen){
        try{if(await store.getItemAsync(key)==='1')seen=true;}
        catch{/* Optional. Public access must still work. */}
      }
      return seen;
    },
    async mark(){
      seen=true;
      try{await store.setItemAsync(key,'1');}
      catch{/* Keep the current session usable without storage. */}
    },
  };
}

export type GuestPage='welcome'|'questions'|'today';
export function entryPage(account:boolean,seen:boolean):GuestPage|'dashboard'{
  return account?'dashboard':seen?'today':'welcome';
}
export function guestDestination(tab:'today'|'talk'|'journal'|'breathe'){
  switch(tab){
    case 'today':return 'today';
    case 'talk':return 'home';
    case 'journal':return 'account-required';
    case 'breathe':return 'calm';
  }
}
