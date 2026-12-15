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
