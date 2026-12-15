type Reply = {status:number; data:unknown};
type Get = (path:string, signal?:AbortSignal) => Promise<Reply>;
type Post = (path:string, payload:unknown) => Promise<Reply>;
type Entry = {mood:number; anxiety:number; energy:number; sleep:number; note?:string};
const path='/api/patients/me/emotional-entries/';
const valid=(v:unknown):v is number => typeof v==='number' && Number.isInteger(v) && v>=1 && v<=5;
function parse(value:unknown) {
  const row=value as Record<string,unknown>|null;
  if (!row || typeof row.id!=='number' || typeof row.local_date!=='string' ||
      !valid(row.mood_score) || !valid(row.anxiety_level) || !valid(row.energy_level) ||
      !valid(row.sleep_quality) || !['PRIVATE','SHARED_WITH_PRO'].includes(String(row.visibility))) {
    throw new Error('invalid-entry');
  }
  return {id:row.id,date:row.local_date,mood:row.mood_score,anxiety:row.anxiety_level,
    energy:row.energy_level,sleep:row.sleep_quality,note:typeof row.note==='string'?row.note:'',
    shared:row.visibility==='SHARED_WITH_PRO'};
}
export function createEmotionalJournal(get:Get,post:Post) {
  async function history(signal?:AbortSignal) {
    const {status,data}=await get(path,signal);
    const rows=Array.isArray(data)?data:(data as {results?:unknown}|null)?.results;
    if (status!==200 || !Array.isArray(rows)) throw new Error('history-unavailable');
    return rows.map(parse);
  }
  async function save(entry:Entry) {
    const {mood,anxiety,energy,sleep,note=''}=entry;
    if (![mood,anxiety,energy,sleep].every(valid) || Array.from(note).length>2000) {
      throw new Error('invalid-entry');
    }
    const reply=await post(path,{mood_score:mood,anxiety_level:anxiety,energy_level:energy,
      sleep_quality:sleep,note,visibility:'PRIVATE'});
    if (reply.status!==201) throw new Error('entry-not-saved');
    const created=parse(reply.data);
    if (created.shared) throw new Error('unexpected-visibility');
    return created;
  }
  return {history,save};
}
