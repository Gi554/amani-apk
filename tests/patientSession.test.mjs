import test from 'node:test';
import assert from 'node:assert/strict';
import { createPatientSession } from '../src/services/patientSession.ts';
function setup(post){
  let pair = {access:'old',refresh:'r'};
  const session = createPatientSession({
    read:async()=>pair,write:async p=>{pair=p},clear:async()=>{pair=null}
  }, post);
  return {session,stored:()=>pair};
}
const get = async token=>({status:token==='old'?401:200,data:null});
test('concurrent reads refresh once and preserve refresh token',async()=>{
  let calls=0;
  const {session,stored}=setup(async (url,body)=>{
    assert.equal(url,'/api/pro/token/refresh/');
    assert.deepEqual(body,{refresh:'r'});
    calls++; return {status:200,data:{access:'new'}};
  });
  const replies=await Promise.all([session.read(get),session.read(get)]);
  assert.deepEqual(replies.map(r=>r.status),[200,200]);
  assert.equal(calls,1);assert.equal(stored().refresh,'r');
});
test('logout blocks late refresh results',async()=>{
  const started=Promise.withResolvers(), reply=Promise.withResolvers();
  const {session,stored}=setup(()=>{started.resolve();return reply.promise});
  const req=session.read(get);
  await started.promise;await session.logout();
  reply.resolve({status:200,data:{access:'late'}});
  await assert.rejects(req,/session-ended/);assert.equal(stored(),null);
});
test('transient failures keep the session, revoked tokens clear it',async()=>{
  for (const status of [503,401]){
    const {session,stored}=setup(async()=>({status,data:null}));
    await assert.rejects(session.read(get),status===503?/refresh-unavailable/:/session-ended/);
    assert.equal(!!stored(),status===503);
  }
});
test('only one retry, no renewal on forbidden reads',async()=>{
  let calls=0;
  const {session}=setup(async()=>{calls++;return {status:200,data:{access:'next'}}});
  await session.read(async()=>({status:403,data:null}));assert.equal(calls,0);
  await session.read(async()=>({status:401,data:null}));assert.equal(calls,1);
});

test('revocation resets private navigation once, a temporary failure does not',async()=>{
  for(const status of [401,403,503]){
    const {session}=setup(async()=>({status,data:null}));
    const events=[];
    const unsubscribe=session.subscribe(()=>events.push(session.boundary()));
    await Promise.allSettled([session.read(get),session.read(get)]);
    assert.deepEqual(events,status===503?[]:[1]);
    assert.equal(await session.available(),status===503);
    unsubscribe();
    await session.logout();
    assert.deepEqual(events,status===503?[]:[1]);
  }
});

test('closing a session immediately blocks access even if clearing storage fails',async()=>{
  let warned=false;
  const session=createPatientSession({
    read:async()=>({access:'old',refresh:'r'}),
    clear:async()=>{throw Error('locked')}
  },assert.fail,()=>{warned=true});
  const clearing=session.logout();
  assert.equal(session.boundary(),1);
  await assert.rejects(clearing,/locked/);
  assert.equal(warned,true);
  assert.equal(await session.available(),false);
  await assert.rejects(session.write(assert.fail),/session-ended/);
  await assert.rejects(session.read(assert.fail),/session-ended/);
});

test('logout during credential lookup prevents sending with a previous account',async()=>{
  const lookup=Promise.withResolvers(),started=Promise.withResolvers();
  const session=createPatientSession({
    read:()=>{started.resolve();return lookup.promise},clear:async()=>{}
  },assert.fail);
  const request=session.write(assert.fail);
  await started.promise;
  const clearing=session.logout();
  lookup.resolve({access:'old',refresh:'r'});
  await assert.rejects(request,/session-ended/);
  await clearing;
});

test('a late mutation result cannot enter a new session and writes are never retried',async()=>{
  const {session}=setup(assert.fail);
  const sent=Promise.withResolvers(),response=Promise.withResolvers();
  const request=session.write(token=>{sent.resolve(token);return response.promise});
  assert.equal(await sent.promise,'old');
  await session.logout();
  await session.login({access:'new',refresh:'r2'});
  response.resolve({status:200,data:{}});
  await assert.rejects(request,/session-ended/);
  let count=0;
  const result=await session.write(async token=>{
    count++;assert.equal(token,'new');return {status:401,data:null};
  });
  assert.equal(count,1);
  assert.equal(result.status,401);
});
