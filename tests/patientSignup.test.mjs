import test from 'node:test';
import assert from 'node:assert/strict';
import { createPatientSignup } from '../src/services/patientSignup.ts';
const input={firstName:'Test',lastName:'Demo',gender:'FEMALE',phone:'00 229 01 00 00 00 00',
  email:' TEST@example.org ',password:'example123',confirmation:'example123',usePseudonym:false};
test('activation challenge contains no password or recovery code',async()=>{
  const signup=createPatientSignup(async(path,body)=>{
    assert.equal(path,'/api/patients/create/');
    assert.equal(body.phone_number,'+2290100000000');
    assert.equal(body.pseudonym,'');
    assert.equal('confirmation' in body,false);
    return {status:201,data:{email:body.email,recovery_code:'demo'}};
  });
  const result=await signup({...input,pseudonym:'unused'});
  assert.deepEqual(result.challenge,{email:'test@example.org',purpose:'ACCOUNT_VERIFICATION'});
  assert.equal(result.recoveryCode,'demo');
});
test('invalid input never sends a request',async()=>{
  const signup=createPatientSignup(async()=>assert.fail());
  for(const patch of [{phone:'1'},{confirmation:'wrong'},{usePseudonym:true}]){
    await assert.rejects(signup({...input,...patch}),/invalid-|missing-/);
  }
});
test('service failure and throttling are distinct',async()=>{
  for(const status of [503,429]) await assert.rejects(createPatientSignup(async()=>({status}))(input),
    status===503?/signup-unavailable/:/rate-limited/);
});
