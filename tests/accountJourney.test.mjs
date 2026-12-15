import test from 'node:test';
import assert from 'node:assert/strict';
import {createApi} from '../src/api/http.ts';
import {createPatientSignup} from '../src/services/patientSignup.ts';
import {createPatientLogin} from '../src/services/patientLogin.ts';
import {createSessionVault} from '../src/services/sessionVault.ts';
import {createPatientSession} from '../src/services/patientSession.ts';
import {createAccountData} from '../src/services/accountData.ts';
import {createPasswordRecovery} from '../src/services/passwordRecovery.ts';

const email='demo@example.invalid';
const input={firstName:'Test',lastName:'Demo',gender:'FEMALE',phone:'+2290100000000',
  email,password:'example123',confirmation:'example123',usePseudonym:true,pseudonym:'Demo'};
const erase='/api/me/delete-account/';
const refresh='/api/pro/token/refresh/';
const ok={message:'OK'};

function setup(respond){
  const calls=[],store=new Map();
  const api=createApi('https://demo.invalid',async(url,init)=>{
    const path=new URL(url).pathname;
    calls.push({path,body:JSON.parse(init.body),auth:init.headers.Authorization});
    return respond(path);
  });
  const vault=createSessionVault({
    getItemAsync:async k=>store.get(k)??null,
    setItemAsync:async(k,v)=>{store.set(k,v);},
    deleteItemAsync:async k=>{store.delete(k);}
  },'test');
  const session=createPatientSession(vault,api.post);
  const account=createAccountData(null,(path,body)=>session.write(token=>api.post(path,body,{token})));
  return {calls,session,vault,account,signup:createPatientSignup(api.post),
    login:createPatientLogin(api.post),recovery:createPasswordRecovery(api.post)};
}

test('activation stores only session tokens, then confirmed erasure and logout clear them',async()=>{
  const pair={access:'first',refresh:'second'};
  const {signup,login,vault,session,account,calls}=setup(path=>{
    if(path==='/api/patients/create/')return Response.json({email,recovery_code:'example'},{status:201});
    if(path==='/api/verify-otp/')return Response.json(pair);
    return Response.json(ok);
  });
  const {challenge}=await signup(input);
  assert.equal(await session.available(),false);
  await session.login(await login.verify(challenge,'012345'));
  assert.deepEqual(await vault.read(),pair);
  assert.deepEqual(calls[1].body,{email,code:'012345',purpose:'ACCOUNT_VERIFICATION'});
  assert.equal(await account.erase(input.password),'deleted');
  await session.logout();
  assert.equal(await vault.read(),null);
  await assert.rejects(account.erase(input.password),/session-ended/);
  assert.equal(calls.length,3);
  assert.equal(calls[2].path,erase);
  assert.equal(calls[2].auth,'Bearer first');
});

test('password recovery never opens a session or treats an expired code as success',async()=>{
  const {recovery,session,calls}=setup(path=>path==='/api/reset-password/'&&calls.length===2
    ?Response.json({error:'expired'},{status:400}):Response.json(ok));
  await recovery.request(email);
  const reset=code=>recovery.reset(email,code,input.password,input.password);
  await assert.rejects(reset('012345'),/reset-rejected/);
  await reset('112345');
  assert.equal(await session.available(),false);
  assert.deepEqual(calls.map(c=>c.path),['/api/forgot-password/','/api/reset-password/','/api/reset-password/']);
});

for(const status of [200,401]){
  test('erasure is never replayed after 401 with refresh status '+status,async()=>{
    const {account,session,calls}=setup(path=>path===refresh
      ?Response.json({access:'new'},{status}):Response.json({},{status:401}));
    await session.login({access:'a',refresh:'r'});
    await assert.rejects(account.erase(input.password),status===200?/unconfirmed/:/session-ended/);
    assert.equal(await session.available(),status===200);
    assert.deepEqual(calls.map(c=>c.path),[erase,refresh]);
  });
}

for(const [label,data] of [['empty',null],['blank',{message:'  '}],['conflicting',{...ok,error:'failure'}]]){
  test('rejects '+label+' recovery confirmations even with HTTP 200',async()=>{
    const {recovery}=setup(()=>Response.json(data));
    await assert.rejects(recovery.request(email),/reset-unavailable/);
    await assert.rejects(recovery.reset(email,'012345',input.password,input.password),/reset-unavailable/);
  });
  test('rejects '+label+' erasure confirmations even with HTTP 200',async()=>{
    const {account,session}=setup(()=>Response.json(data));
    await session.login({access:'a',refresh:'r'});
    await assert.rejects(account.erase(input.password),/unconfirmed/);
  });
}
