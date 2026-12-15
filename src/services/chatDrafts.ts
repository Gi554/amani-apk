// Scoped to one mounted inbox. No persistence, network or shared singleton.
export function createChatDrafts(){
  let owner='';
  const values=new Map<string,string>();
  return {
    select(user:string){
      if(owner!==user)values.clear();
      owner=user;
    },
    read(user:string,id:string){
      return user && user===owner ? values.get(id)??'' : '';
    },
    write(user:string,id:string,text:string){
      if(!user||user!==owner)return;
      if(text.trim())values.set(id,text);
      else values.delete(id);
    },
    forget(id:string){values.delete(id);}
  };
}
