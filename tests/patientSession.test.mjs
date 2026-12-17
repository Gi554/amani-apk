import test from 'node:test';
import assert from 'node:assert/strict';
import { createDistress } from '../src/services/distress.ts';
import { createPatientSession } from '../src/services/patientSession.ts';
function setup(post){
  let pair = {access:'old',refresh:'r'};
  const session = createPatientSession({
    read:async()=>pair,write:async p=>{pair=p},clear:async()=>{pair=null}
  }, post);
  return {session,stored:()=>pair};
}
const get = async token=>({status:token==='old'?401:200,data:null});
test('simultaneous foreground reads share one vault operation without caching the token',async()=>{
  const tokens=[],responses=[];
  let reads=0;
  const session=createPatientSession({
    read:async()=>({access:'demo'+ ++reads,refresh:'r'})
  },assert.fail);
  const send=async token=>{tokens.push(token);return {status:200,data:responses.push(token)};};
  const result=await Promise.all(Array.from({length:8},()=>session.read(send)));
  assert.equal(reads,1);
  assert.deepEqual(tokens,Array(8).fill('demo1'));
  assert.equal(new Set(result.map(r=>r.data)).size,8);
  await session.read(send);
  assert.equal(tokens.at(-1),'demo2');
});

test('a failed shared lookup is released and the next attempt can recover',async()=>{
  let reads=0;
  const session=createPatientSession({read:async()=>{
    if(++reads===1)throw Error('storage-unavailable');
    return {access:'next',refresh:'r'};
  }},assert.fail);
  const result=await Promise.allSettled([session.read(assert.fail),session.read(assert.fail)]);
  assert.ok(result.every(r=>r.reason.message==='storage-unavailable'));
  assert.equal((await session.read(get)).status,200);
  assert.equal(reads,2);
});

test('logout invalidates all waiters and cannot leak a pending lookup into the next login',async()=>{
  const gate=Promise.withResolvers(),started=Promise.withResolvers();
  let pair;
  const session=createPatientSession({
    read:async()=>{started.resolve();return pair??gate.promise;},
    clear:async()=>{pair=null;},write:async next=>{pair=next;}
  },assert.fail);
  const old=Promise.allSettled([session.read(assert.fail),session.write(assert.fail)]);
  await started.promise;
  const logout=session.logout();
  const login=session.login({access:'other',refresh:'other-r'});
  gate.resolve({access:'old',refresh:'old-r'});
  await Promise.all([login,logout]);
  assert.ok((await old).every(r=>r.reason.message==='session-ended'));
  const result=await session.read(async token=>({status:200,data:token}));
  assert.equal(result.data,'other');
});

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

const jwt=seconds=>'h.'+Buffer.from(JSON.stringify({exp:Math.floor(Date.now()/1000)+seconds,name:'Ɖɔ'})).toString('base64url')+'.s';
test('an expired session is renewed before the support request, which is sent once',async()=>{
  const fresh=jwt(3600);
  let renewals=0;
  const {session}=setup(async()=>{renewals++;return {status:200,data:{access:fresh}}});
  await session.login({access:jwt(-60),refresh:'r'});
  const sent=[];
  const api=createDistress(assert.fail,()=>session.write(async token=>{
    sent.push(token);
    return {status:201,data:{alert_id:5,status:'PENDING',escalation_count:0}};
  }));
  assert.equal((await api.request(true)).state,'PENDING');
  assert.deepEqual(sent,[fresh]);
  await session.write(async token=>{sent.push(token);return {status:200,data:null}});
  assert.deepEqual(sent,[fresh,fresh]);assert.equal(renewals,1);
});
test('a refused write is not replayed, but the next attempt uses a renewed session',async()=>{
  const {session}=setup(async()=>({status:200,data:{access:'new'}}));
  const sent=[];
  const send=async token=>{sent.push(token);return {status:token==='old'?401:201,data:null}};
  assert.equal((await session.write(send)).status,401);
  assert.deepEqual(sent,['old']);
  assert.equal((await session.write(send)).status,201);
  assert.deepEqual(sent,['old','new']);
});
test('without a renewal the server decides, after a revocation nothing is sent',async()=>{
  const late=jwt(-60);
  const offline=setup(async()=>{throw Error('offline')});
  await offline.session.login({access:late,refresh:'r'});
  const sent=[];
  await offline.session.write(async token=>{sent.push(token);return {status:200,data:null}});
  assert.deepEqual(sent,[late]);
  const revoked=setup(async()=>({status:401,data:null}));
  await revoked.session.login({access:late,refresh:'r'});
  await assert.rejects(revoked.session.write(assert.fail),/session-ended/);
});
test('other refusals and timeouts neither renew nor replay a write',async()=>{
  let renewals=0,sent=0;
  const {session}=setup(async()=>{renewals++;return {status:200,data:{access:'new'}}});
  await assert.rejects(session.write(async()=>{sent++;throw Error('timeout')}),/timeout/);
  for(const status of [400,403,409,502,503])await session.write(async()=>{sent++;return {status,data:null}});
  assert.equal(sent,6);assert.equal(renewals,0);
});
