import test from 'node:test';
import assert from 'node:assert/strict';
import {createPaymentHistory} from '../src/services/paymentHistory.ts';
const item={id:2,reference:'TEST',purpose:'CONSULTATION',amount:'2500.00',status:'PENDING',
  professional_name:'demo@example.org',created_at:'2026-01-01',gateway:'private'};
test('reads all pages from the fixed route and excludes emails and gateway details',async()=>{
  const paths=[];
  const load=createPaymentHistory(async path=>{
    paths.push(path);
    return {status:200,data:{results:[{...item,id:paths.length}],next:paths.length===1?'https://example.org/other':null}};
  });
  const records=await load();
  assert.deepEqual(paths,['/api/me/payments/','/api/me/payments/?page=2']);
  assert.equal(records.length,2);
  assert.equal(records[0].professionalName,null);
  assert.equal('gateway' in records[0],false);
  assert.equal(records[0].amount,'2500.00');
});
test('never invents amounts or silently truncates repeating pages',async()=>{
  await assert.rejects(createPaymentHistory(async()=>({status:200,data:[{...item,amount:null}]}))(),/invalid/);
  await assert.rejects(createPaymentHistory(async()=>({status:200,data:{results:[item],next:'again'}}))(),/repeated/);
});
