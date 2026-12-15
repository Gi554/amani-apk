export function notificationAccess(){
  let generation=0;
  return {
    invalidate(){generation++;},
    request(){
      const current=generation;
      return ()=>current===generation;
    }
  };
}

export function notificationTarget(kind:string){
  if(kind.startsWith('APPOINTMENT'))return 'agenda';
  if(kind.startsWith('SUPPORT_GROUP'))return 'groups';
  if(kind==='MESSAGE')return 'talk';
  return 'detail';
}
