import test from 'node:test';
import assert from 'node:assert/strict';
import {createApi} from '../src/api/http.ts';
import {createPatientSession} from '../src/services/patientSession.ts';
import {createEmotionalJournal} from '../src/services/emotionalJournal.ts';
import {createVisibility} from '../src/services/visibility.ts';

const root='/api/patients/me/emotional-entries/';
const detail=root+'7/';
const values={mood:4,anxiety:2,energy:3,sleep:4,note:'Exemple fictif',emotions:['calme'],contextTags:['sport']};

async function setup(){
  let row, tokens, respond;
  const requests=[];
  const api=createApi('https://demo.invalid',async(url,init)=>{
    const path=new URL(url).pathname;
    const body=init.body && JSON.parse(init.body);
    requests.push([init.method,path,body,init.headers.Authorization]);
    if(respond)return respond();
    if(init.method==='GET' && path===root)return Response.json(row?[row]:[]);
    if(init.method==='POST' && path===root && !row){
      row={id:7,local_date:'2026-12-15',...body};
      return Response.json(row,{status:201});
    }
    if(init.method==='PATCH' && path===detail && row){
      row={...row,...body};
      return Response.json(row);
    }
    return Response.json({}, {status:400});
  });
  const session=createPatientSession({
    read:async()=>tokens,write:async value=>{tokens=value;},clear:async()=>{tokens=null;}
  },api.post);
  await session.login({access:'a',refresh:'first'});
  const write=method=>(path,body)=>session.write(token=>api[method](path,body,{token}));
  const journal=createEmotionalJournal(path=>session.read(token=>api.get(path,{token})),write('post'),write('patch'));
  return {journal,session,visibility:createVisibility(write('patch')),requests,
    intercept:handler=>{respond=handler;},stored:()=>row};
}

test('a private edit cannot inherit sharing enabled on another device since the last read',async()=>{
  const {journal,stored,requests}=await setup();
  await journal.save(values);
  const [local]=await journal.history();
  assert.equal(local.shared,false);
  stored().visibility='SHARED_WITH_PRO';
  const edited=await journal.save({...local,mood:1,shared:true},local.id);
  assert.equal(edited.shared,false);
  assert.equal(stored().visibility,'PRIVATE');
  assert.equal(stored().mood_score,1);
  assert.equal(requests.length,3);
  assert.equal(requests[2][2].visibility,'PRIVATE');
});

test('share and withdraw a day without resending scores or note, then reload',async()=>{
  const {journal,visibility,requests}=await setup();
  const day=await journal.save(values);
  await visibility('day',day.id,true);
  assert.equal((await journal.history())[0].shared,true);
  await visibility('day',day.id,false);
  const [privateDay]=await journal.history();
  assert.equal(privateDay.shared,false);
  assert.equal(privateDay.note,values.note);
  assert.deepEqual(requests.filter(([method])=>method==='PATCH'),[
    ['PATCH',detail,{visibility:'SHARED_WITH_PRO'},'Bearer a'],
    ['PATCH',detail,{visibility:'PRIVATE'},'Bearer a']
  ]);
});

test('lost response during withdrawal is never treated as confirmation or replayed',async()=>{
  const {journal,visibility,intercept,requests,stored}=await setup();
  await journal.saveAfterShareConfirmation(values);
  intercept(()=>{throw Error('offline');});
  await assert.rejects(visibility('day',7,false),/offline/);
  assert.equal(requests.length,2);
  assert.equal(stored().visibility,'SHARED_WITH_PRO');
  intercept(null);
  assert.equal((await journal.history())[0].shared,true);
  await visibility('day',7,false);
  assert.equal((await journal.history())[0].shared,false);
});

test('a late response to a sharing request cannot confirm sharing in another account',async()=>{
  const {journal,visibility,session,intercept,requests}=await setup();
  await journal.save(values);
  const started=Promise.withResolvers(),late=Promise.withResolvers();
  intercept(()=>{started.resolve();return late.promise;});
  const sharing=visibility('day',7,true);
  await started.promise;
  await session.logout();
  await session.login({access:'b',refresh:'second'});
  late.resolve(Response.json({id:7,visibility:'SHARED_WITH_PRO'}));
  await assert.rejects(sharing,/session-ended/);
  assert.equal(requests.length,2);
  assert.equal(requests[1][3],'Bearer a');
});
