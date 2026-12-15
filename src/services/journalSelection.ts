export type Options={range:'30'|'3m'|'all';voices:boolean;pages:boolean};
type Get=(path:string,signal?:AbortSignal)=>Promise<{status:number;data:unknown}>;
export type RecordLine={date:string;heading:string;body:string};
const local=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function startDate(now:Date,range:Options['range']){
  if(range==='all')return '0001-01-01';
  const d=new Date(now);
  if(range==='30')d.setDate(d.getDate()-29);
  else {
    const day=d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth()-3);
    d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));
  }
  return local(d);
}
export function createJournalExport(get:Get){
  return async function collect(options:Options,signal?:AbortSignal,now=new Date()){
    const from=startDate(now,options.range),to=local(now);
    const entries:RecordLine[]=[];
    async function load(kind:'emotional-entries'|'journal-notes'){
      const seen=new Set<number>();
      const root='/api/patients/me/'+kind+'/?from='+from+'&to='+to;
      for(let page=1;page<=500;page++){
        if(signal?.aborted)throw Error('cancelled');
        const {status,data}=await get(root+(page===1?'':'&page='+page),signal);
        const result=data as {next?:unknown;results?:unknown}|null;
        const rows=Array.isArray(data)?data:result?.results;
        if(status!==200||!Array.isArray(rows))throw Error('invalid-history');
        const before=seen.size;
        for(const row of rows){
          if(!Number.isSafeInteger(row?.id)||typeof row.local_date!=='string'||
            !/^\d{4}-\d{2}-\d{2}$/.test(row.local_date))throw Error('invalid-row');
          if(seen.has(row.id))continue;
          seen.add(row.id);
          const date=row.local_date;
          if(date<from||date>to)continue;
          if(kind==='journal-notes'){
            if(typeof row.content!=='string')throw Error('invalid-page');
            entries.push({date,heading:typeof row.title==='string'&&row.title.trim()?row.title:'Page écrite',body:row.content});
          }else{
            if(options.pages&&typeof row.note==='string'&&row.note.trim()){
              entries.push({date,heading:'Note du jour',body:row.note});
            }
            if(!options.voices)continue;
            const values=[row.mood_score,row.energy_level,row.anxiety_level,row.sleep_quality];
            if(!values.every(n=>Number.isInteger(n)&&n>=1&&n<=5))throw Error('invalid-score');
            const body=values.map((n,i)=>['Humeur','Énergie','Tension','Sommeil'][i]+' '+n+'/5').join('    ·    ');
            const labels=[row.emotions,row.context_tags].flatMap(list=>Array.isArray(list)?
              list.filter(item=>typeof item==='string'):[]);
            entries.push({date,heading:'Voix du jour',body:labels.length?body+'\n'+labels.join(' · '):body});
          }
        }
        if(!result?.next)return;
        if(seen.size===before)throw Error('incomplete-history');
      }
      throw Error('incomplete-history');
    }
    if(options.voices||options.pages)await load('emotional-entries');
    if(options.pages)await load('journal-notes');
    if(!entries.length)throw Error('empty-journal');
    return entries.sort((a,b)=>a.date.localeCompare(b.date));
  };
}
