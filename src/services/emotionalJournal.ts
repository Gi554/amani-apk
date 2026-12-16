type Reply = {status:number;data:unknown};
type Get = (path:string,signal?:AbortSignal)=>Promise<Reply>;
type Write = (path:string,payload:unknown)=>Promise<Reply>;
type Score=1|2|3|4|5;
type Entry = {mood:number;anxiety:number;energy:number;sleep:number;note?:string;
  contextTags?:readonly string[];emotions?:readonly string[]};
type Day=Entry & {id:number;date:string;note:string;shared:boolean};
const root='/api/patients/me/emotional-entries/';
const valid=(v:unknown):v is Score=>typeof v==='number'&&Number.isInteger(v)&&v>=1&&v<=5;
function tags(value:unknown):string[]{
  if(value==null)return [];
  if(!Array.isArray(value)||value.length>10||!value.every(v=>typeof v==='string'))throw Error('invalid-tags');
  return [...value];
}
function parse(value:unknown) {
  const row=value as Record<string,unknown>|null;
  if(!row||typeof row.id!=='number'||typeof row.local_date!=='string'||
      !valid(row.mood_score)||!valid(row.anxiety_level)||!valid(row.energy_level)||
      !valid(row.sleep_quality)||!['PRIVATE','SHARED_WITH_PRO'].includes(String(row.visibility))) {
    throw new Error('invalid-entry');
  }
  return {id:row.id,date:row.local_date,mood:row.mood_score,anxiety:row.anxiety_level,
    energy:row.energy_level,sleep:row.sleep_quality,note:typeof row.note==='string'?row.note:'',
    shared:row.visibility==='SHARED_WITH_PRO',emotions:tags(row.emotions),contextTags:tags(row.context_tags)};
}
function sameTags(a:readonly string[]=[],b:readonly string[]=[]){
  return a.length===b.length&&a.every((v,i)=>v===b[i]);
}
function sameDay(a:Day,b:Day){
  return a.id===b.id&&a.date===b.date&&a.shared===b.shared&&a.note===b.note&&
    a.mood===b.mood&&a.anxiety===b.anxiety&&a.energy===b.energy&&a.sleep===b.sleep&&
    sameTags(a.emotions,b.emotions)&&sameTags(a.contextTags,b.contextTags);
}
export function createEmotionalJournal(get:Get,post:Write,patch?:Write,remove?:(path:string)=>Promise<Reply>) {
  const deleting=new Set<number>();
  async function deleteDay(day:Day){
    const {id}=day;
    if(!remove||!Number.isSafeInteger(id)||id<=0)throw Error('invalid-id');
    if(deleting.has(id))throw Error('deletion-in-progress');
    deleting.add(id);
    try{
      const path=root+id+'/';
      const live=await get(path);
      if(live.status!==200)throw Error('entry-unavailable');
      if(!sameDay(day,parse(live.data)))throw Error('entry-changed');
      const reply=await remove(path);
      if(reply.status!==204)throw Error('deletion-unconfirmed');
    }finally{deleting.delete(id);}
  }
  async function history(signal?:AbortSignal) {
    const {status,data}=await get(root,signal);
    const rows=Array.isArray(data)?data:(data as {results?:unknown}|null)?.results;
    if(status!==200||!Array.isArray(rows))throw new Error('history-unavailable');
    return rows.map(parse);
  }
  async function write(entry:Entry,id:number|undefined,confirmed:boolean) {
    const {mood,anxiety,energy,sleep,note=''}=entry;
    if(![mood,anxiety,energy,sleep].every(valid)||Array.from(note).length>2000)throw new Error('invalid-entry');
    const body={mood_score:mood,anxiety_level:anxiety,energy_level:energy,
      sleep_quality:sleep,note,emotions:tags(entry.emotions),context_tags:tags(entry.contextTags),
      // A private edit must not inherit sharing enabled elsewhere since the last read.
      visibility:confirmed?'SHARED_WITH_PRO':'PRIVATE'};
    let reply:Reply;
    if(id===undefined){
      reply=await post(root,body);
    }else{
      if(!patch||!Number.isSafeInteger(id)||id<=0)throw Error('invalid-id');
      reply=await patch(root+id+'/',body);
    }
    if(reply.status!==(id===undefined?201:200))throw new Error('entry-not-saved');
    const created=parse(reply.data);
    if(created.shared!==confirmed)throw new Error('unexpected-visibility');
    if(id!==undefined&&created.id!==id)throw Error('wrong-entry');
    return created;
  }
  function save(entry:Entry,id?:number){return write(entry,id,false);}
  function saveAfterShareConfirmation(entry:Entry,id?:number){return write(entry,id,true);}
  return {history,save,saveAfterShareConfirmation,deleteDay};
}
