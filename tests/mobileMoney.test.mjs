import test from 'node:test';
import assert from 'node:assert/strict';
import { createMobileMoney } from '../src/services/mobileMoney.ts';
test('normalizes phone, never supplies an amount, never treats pending as success',async()=>{
  const service=createMobileMoney(async(path,body)=>{
    assert.equal(path,'/api/consultations/4/pay/');
    assert.deepEqual(body,{payment_network:'moov',payment_phone:'0100000000'});
    return {status:202,data:{reference:'TEST-1',status:'PENDING'}};
  });
  assert.equal((await service.initiate(4,'moov','+229 01 00 00 00 00')).status,'PENDING');
});
test('one request for double tap, ambiguous timeout is not retried',async()=>{
  let count=0;
  const service=createMobileMoney(async()=>{count++;throw Error('timeout')});
  const send=()=>service.initiate(1,'mtn','0100000000');
  await Promise.all([assert.rejects(send(),/check-payment-history/),assert.rejects(send(),/in-progress/)]);
  assert.equal(count,1);
});
test('checks reference before returning status',async()=>{
  const service=createMobileMoney(async()=>({status:200,data:{reference:'ok',status:'SUCCESS'}}));
  assert.equal((await service.refresh('ok')).status,'SUCCESS');
  await assert.rejects(service.refresh('other'),/check-payment/);
  await assert.rejects(service.refresh('../'),/invalid-reference/);
  await assert.rejects(service.initiate(1,'mtn','123'),/invalid-phone/);
});
