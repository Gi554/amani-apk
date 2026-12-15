import test from 'node:test';
import assert from 'node:assert/strict';
import { createPatientLogin } from '../src/services/patientLogin.ts';

const email = 'test@example.org';
const challenge = { email, purpose: 'LOGIN_2FA' };
const mock = (status, data) => createPatientLogin(async () => ({status, data}));

test('normalizes email, preserves the password and forwards cancellation', async () => {
  const signal = new AbortController().signal;
  const auth = createPatientLogin(async (path, payload, options) => {
    assert.equal(path, '/api/patients/login/');
    assert.deepEqual(payload, {email, password:' example '});
    assert.equal(options.signal, signal);
    return {status:200, data:{email, '2fa_required':true}};
  });
  assert.deepEqual(await auth.start(' TEST@example.org ',' example ',signal), challenge);
});

test('account verification requires the explicit flag on 403', async () => {
  const auth = mock(403, {email, verification_required:true});
  assert.deepEqual(await auth.start(email,'demo'), {email,purpose:'ACCOUNT_VERIFICATION'});
  await assert.rejects(mock(403,{}).start(email,'demo'),{reason:'access-denied'});
});

test('missing credentials and invalid OTP never reach the server', async () => {
  const auth = createPatientLogin(async () => assert.fail('unexpected request'));
  await assert.rejects(auth.start(' ','demo'),{reason:'missing-fields'});
  for (const value of ['12345','abcd00','1234567']) {
    await assert.rejects(auth.verify(challenge,value),{reason:'invalid-code'});
  }
});

test('never accepts a missing challenge or another address', async () => {
  for (const data of [null,{}, {email:'other@example.org','2fa_required':true}]) {
    await assert.rejects(mock(200,data).start(email,'demo'),{reason:'unexpected-response'});
  }
});

test('forwards the exact OTP purpose, preserves leading zeros and returns only tokens', async () => {
  for (const purpose of ['LOGIN_2FA','ACCOUNT_VERIFICATION']) {
    const auth = createPatientLogin(async (path, payload) => {
      assert.equal(path,'/api/verify-otp/');
      assert.deepEqual(payload,{email,code:'012345',purpose});
      return {status:200,data:{access:'a',refresh:'r',extra:1}};
    });
    assert.deepEqual(await auth.verify({email,purpose},' 012345 '),{access:'a',refresh:'r'});
  }
});

test('rejects incomplete tokens and maps errors without leaking server messages', async () => {
  await assert.rejects(mock(200,{access:'a'}).verify(challenge,'123456'),{reason:'unexpected-response'});
  for (const [status,reason] of [[400,'invalid-code'],[429,'rate-limited'],[503,'unavailable']]) {
    await assert.rejects(mock(status,{error:'private'}).verify(challenge,'123456'),{reason,message:reason});
  }
  await assert.rejects(mock(401,{}).start(email,'demo'),{reason:'invalid-credentials'});
});
