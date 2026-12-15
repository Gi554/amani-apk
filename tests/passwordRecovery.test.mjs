import test from 'node:test';
import assert from 'node:assert/strict';
import { createPasswordRecovery } from '../src/services/passwordRecovery.ts';
test('uses dedicated reset routes, not login OTP',async()=>{
  const sent=[];
  const service=createPasswordRecovery(async(path,data)=>{sent.push([path,data]);return {status:200,data:{message:'OK'}}});
  const {email}=await service.request(' DEMO@example.org ');
  await service.reset(email,'012345','password1','password1');
  assert.deepEqual(sent,[['/api/forgot-password/',{email:'demo@example.org'}],
    ['/api/reset-password/',{email,code:'012345',new_password:'password1'}]]);
});
test('no call with malformed input',async()=>{
  const service=createPasswordRecovery(async()=>assert.fail());
  await assert.rejects(service.request(''),/missing-email/);
  await assert.rejects(service.reset('a','abc','12345678','12345678'),/invalid-code/);
  await assert.rejects(service.reset('a','123456','12345678','x'),/invalid-password/);
});
test('does not expose response contents',async()=>{
  const service=createPasswordRecovery(async()=>({status:429,data:{error:'private'}}));
  await assert.rejects(service.request('demo@example.org'),{message:'rate-limited'});
});
