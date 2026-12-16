import test from 'node:test';
import assert from 'node:assert/strict';
import {createEmotionalJournal} from '../src/services/emotionalJournal.ts';
import {createPatientSession} from '../src/services/patientSession.ts';
import {createApi} from '../src/api/http.ts';

const root='/api/patients/me/emotional-entries/';
const path=root+'7/';
const row={id:7,local_date:'2026-12-15',mood_score:2,anxiety_level:3,energy_level:1,
  sleep_quality:5,note:'Exemple fictif',visibility:'PRIVATE',emotions:['calme'],context_tags:['sport']};
async function setup(detail=()=>Response.json(row),remove=()=>new Response(null,{status:204})){
  const requests=[];
  const api=createApi('https://demo.invalid',async(url,init)=>{
    const p=new URL(url).pathname;
    requests.push([init.method,p,init.headers.Authorization,init.body]);
    if(init.method==='GET'&&p===root)return Response.json([row]);
    if(init.method==='GET'&&p===path)return detail();
    if(init.method==='DELETE'&&p===path)return remove();
    return Response.json({},{status:403});
  });
  let tokens;
  const session=createPatientSession({
    read:async()=>tokens,write:async value=>{tokens=value;},clear:async()=>{tokens=null;}
  },api.post);
  await session.login({access:'a',refresh:'first'});
  const journal=createEmotionalJournal(p=>session.read(t=>api.get(p,{token:t})),api.post,api.patch,
    p=>session.write(t=>api.delete(p,{token:t})));
  const [day]=await journal.history();
  requests.length=0;
  return {day,journal,requests,session};
}

test('remove only the confirmed day without sending the note or touching free pages',async()=>{
  const {day,journal,requests}=await setup();
  await journal.deleteDay(day);
  assert.deepEqual(requests,[['GET',path,'Bearer a',undefined],['DELETE',path,'Bearer a',undefined]]);
});

test('no deletion for invalid IDs or a day changed elsewhere',async()=>{
  const {day,journal,requests}=await setup();
  for(const id of [0,-1,1.2,Number.MAX_SAFE_INTEGER+1,'7']){
    await assert.rejects(journal.deleteDay({...day,id}),/invalid-id/);
  }
  assert.equal(requests.length,0);
  for(const diff of [{id:8},{local_date:'2026-12-14'},{note:''},{visibility:'SHARED_WITH_PRO'},
    {mood_score:3},{anxiety_level:1},{energy_level:5},{sleep_quality:4},{emotions:[]},{context_tags:['repos']}]){
    const s=await setup(()=>Response.json({...row,...diff}));
    await assert.rejects(s.journal.deleteDay(s.day),/entry-changed/);
    assert.deepEqual(s.requests.map(r=>r[0]),['GET']);
  }
});

test('double tap during verification cannot send two deletes',async()=>{
  const {day,journal,requests}=await setup();
  await Promise.all([journal.deleteDay(day),assert.rejects(journal.deleteDay(day),/in-progress/)]);
  assert.deepEqual(requests.map(r=>r[0]),['GET','DELETE']);
});

test('a failed read or logout before verification prevents the delete',async()=>{
  for(const detail of [()=>Response.json({},{status:404}),()=>Response.json({}),()=>{throw Error();}]){
    const s=await setup(detail);
    await assert.rejects(s.journal.deleteDay(s.day));
    assert.equal(s.requests.length,1);
  }
  const s=await setup(async()=>{await s.session.logout();return Response.json(row);});
  await assert.rejects(s.journal.deleteDay(s.day),/session-ended/);
  assert.deepEqual(s.requests.map(r=>r[0]),['GET']);
});

test('uncertain deletion is never replayed or presented as successful',async()=>{
  for(const status of [200,401,403,404,500,null]){
    const s=await setup(undefined,()=>{if(!status)throw Error();return Response.json({},{status});});
    await assert.rejects(s.journal.deleteDay(s.day));
    assert.equal(s.requests.filter(r=>r[0]==='DELETE').length,1);
  }
});
