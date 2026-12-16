import test from 'node:test';
import assert from 'node:assert/strict';
import {createPatientLogin} from '../src/services/patientLogin.ts';
import {createPatientSignup} from '../src/services/patientSignup.ts';

const email='demo@example.invalid';
const purpose='ACCOUNT_VERIFICATION';
test('resend after signup sends only the activation challenge before verification',async()=>{
  const signup=createPatientSignup(async()=>({status:201,data:{email,recovery_code:'private'}}));
  const {challenge}=await signup({firstName:'Test',lastName:'Demo',gender:'FEMALE',email,
    phone:'+2290100000000',password:'example123',confirmation:'example123',usePseudonym:false});
  const signal=new AbortController().signal;
  const requests=[];
  const login=createPatientLogin(async(path,body,options)=>{
    requests.push([path,body,options.signal]);
    return {status:200,data:path.endsWith('/resend-otp/')?{message:'OK'}:{access:'a',refresh:'r'}};
  });
  await login.resendActivation({...challenge,password:'private'},signal);
  await login.verify(challenge,'123456',signal);
  assert.deepEqual(requests,[
    ['/api/resend-otp/',{email,purpose},signal],
    ['/api/verify-otp/',{email,purpose,code:'123456'},signal],
  ]);
});
test('resending never substitutes for a login or password recovery challenge',async()=>{
  const login=createPatientLogin(assert.fail);
  for(const other of ['LOGIN_2FA','PASSWORD_RESET']){
    await assert.rejects(login.resendActivation({email,purpose:other}),/access-denied/);
  }
});
test('a refused, throttled or ambiguous resend never succeeds or retries',async()=>{
  for(const [status,data] of [[429,{}],[502,{}],[200,null],[200,{message:'ok',error:'rejected'}]]){
    let count=0;
    const login=createPatientLogin(async()=>{count++;return {status,data};});
    await assert.rejects(login.resendActivation({email,purpose}),status===429?/rate-limited/:/unavailable/);
    assert.equal(count,1);
  }
});
