type Entry={readonly name:string;delete():void};
type Folder=Entry&{list():Entry[]};
const reader=/^amani-reader-[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
function filesFor(name:string){
  if(name==='amani-voice')return /^clip-[0-9-]+\.m4a$/;
  if(name==='amani-chat-preview')return /^piece-\d+\.(pdf|txt|jpg|png|webp|gif|mp3|aac|wav|m4a|ogg|webm|mp4|mov)$/;
  if(reader.test(name))return /^(source\.pdf|page-\d+\.jpg)$/;
}

// Only at cold start. Android can kill the process without running OnDestroy.
// Never descend into subdirectories or remove a folder with unknown contents.
export function cleanStartupCache(cache:()=>Folder){
  let entries:Entry[];
  try{entries=cache().list();}catch{return;}
  for(const folder of entries){
    try{
      if(!('list' in folder)||typeof folder.list!=='function')continue;
      const match=filesFor(folder.name);
      if(!match)continue;
      for(const file of folder.list() as Entry[]){
        if('list' in file||!match.test(file.name))continue;
        try{file.delete();}catch{/* Retry on the next launch. */}
      }
      if(folder.list().length===0)folder.delete();
    }catch{/* An unavailable cache folder must not prevent access to the app. */}
  }
}
