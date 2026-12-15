type Reply = {status:number; data:unknown};
type Get = (path:string, signal?:AbortSignal) => Promise<Reply>;
type Post = (path:string,body:unknown)=>Promise<Reply>;
function rows({status,data}:Reply):unknown[] {
  const list=Array.isArray(data)?data:(data as {results?:unknown}|null)?.results;
  if(status!==200 || !Array.isArray(list)) throw new Error('list-unavailable');
  return list;
}
const root='/api/patients/me/psychological-tests/';
type Question={id:number;text:string;help:string;min:number;max:number};
type Form={slug:string;questions:Question[]};
function route(slug:string){
  if(!/^[\w-]+$/.test(slug)) throw new Error('invalid-slug');
  return root+slug+'/';
}
function summary(value:unknown){
  const row=value as Record<string,unknown>|null;
  if(typeof row?.title!=='string'||typeof row.slug!=='string') throw new Error('invalid-test');
  return {slug:row.slug,title:row.title,description:typeof row.description==='string'?row.description:'',
    disclaimer:typeof row.disclaimer==='string'?row.disclaimer:''};
}
function result(value:unknown){
  const row=value as Record<string,unknown>|null;
  if(typeof row?.id!=='number'||typeof row.test_slug!=='string'||typeof row.visibility!=='string'){
    throw new Error('invalid-result');
  }
  return {id:row.id,slug:row.test_slug,visibility:row.visibility,
    title:typeof row.test_title==='string'?row.test_title:'',
    label:typeof row.interpretation_label==='string'?row.interpretation_label:'',
    description:typeof row.interpretation_description==='string'?row.interpretation_description:'',
    date:typeof row.completed_at==='string'?row.completed_at:null};
}
export function createQuestionnaires(get:Get,post:Post){
  async function list(signal?:AbortSignal){return rows(await get(root,signal)).map(summary);}
  async function history(signal?:AbortSignal){
    return rows(await get('/api/patients/me/psychological-results/',signal)).map(result);
  }
  async function load(slug:string,signal?:AbortSignal){
    const {status,data}=await get(route(slug),signal);
    const items=(data as {questions?:unknown}|null)?.questions;
    if(status!==200||!Array.isArray(items)||!items.length) throw new Error('test-unavailable');
    const info=summary(data);
    if(info.slug!==slug) throw new Error('wrong-test');
    const questions:Question[]=items.map(q=>{
      if(!Number.isSafeInteger(q?.id)||typeof q.text!=='string'||!Number.isInteger(q.min_score)||
        !Number.isInteger(q.max_score)||q.min_score>q.max_score) throw new Error('invalid-question');
      return {id:q.id,text:q.text,help:typeof q.help_text==='string'?q.help_text:'',min:q.min_score,max:q.max_score};
    });
    return {...info,questions};
  }
  const pending=new Set<string>();
  async function submit(form:Form,answers:ReadonlyMap<number,number>){
    const path=route(form.slug)+'submit/';
    const ids=new Set(form.questions.map(q=>q.id));
    if(!ids.size||ids.size!==form.questions.length||answers.size!==ids.size) throw new Error('incomplete-test');
    const responses=form.questions.map(q=>{
      const score=answers.get(q.id);
      if(score===undefined||!Number.isInteger(score)||score<q.min||score>q.max) throw new Error('invalid-answer');
      return {question_id:q.id,score};
    });
    if(pending.has(path)) throw new Error('submit-in-progress');
    pending.add(path);
    try{
      const reply=await post(path,{responses,visibility:'PRIVATE',share_with_company:false});
      if(reply.status!==201) throw new Error('submission-failed');
      const saved=result(reply.data);
      if(saved.slug!==form.slug||saved.visibility!=='PRIVATE') throw new Error('unexpected-result');
      return saved;
    }finally{pending.delete(path);}
  }
  return {list,load,submit,history};
}
