import test from 'node:test';
import assert from 'node:assert/strict';
import {previewMobileMoney} from '../src/services/mobileMoney.ts';
import {createPatientSession} from '../src/services/patientSession.ts';

const testApi='https://api-test.amanibj.com';
test('preview needs both the explicit switch and the exact test API origin',()=>{
  for(const flag of [undefined,'','true','1','live','production','SANDBOX']){
    assert.equal(previewMobileMoney(testApi,flag,assert.fail),undefined);
  }
  for(const origin of ['https://example.invalid',testApi+'.invalid',testApi+'/other']){
    assert.equal(previewMobileMoney(origin,'sandbox',assert.fail),undefined);
  }
});
test('preview uses the current patient session and existing backend routes only',async()=>{
  const calls=[];
  let tokens;
  const session=createPatientSession({
    read:async()=>tokens,write:async value=>{tokens=value;},clear:async()=>{tokens=null;}
  },assert.fail);
  await session.login({access:'demo',refresh:'test'});
  const gateway=previewMobileMoney(testApi,'sandbox',(path,body)=>session.write(async token=>{
    calls.push([token,path,body]);
    return {status:202,data:{reference:'DEMO',gateway:'FEEXPAY',status:'PENDING',consultation:3}};
  }));
  assert.equal(calls.length,0);
  const result=await gateway.initiate(3,'mtn','0100000000');
  assert.equal(result.status,'PENDING');
  await gateway.refresh(result.reference,3);
  await session.logout();
  // Initiation reports a generic failure. The authenticated transport must send nothing.
  await assert.rejects(gateway.initiate(3,'mtn','0100000000'),/check-payment-history/);
  await assert.rejects(gateway.refresh('DEMO',3),/session-ended/);
  assert.deepEqual(calls,[
    ['demo','/api/consultations/3/pay/',{payment_network:'mtn',payment_phone:'0100000000'}],
    ['demo','/api/payments/DEMO/refresh/',{}]
  ]);
});
