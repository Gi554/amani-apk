import test from 'node:test';
import assert from 'node:assert/strict';
import { createConsultations } from '../src/services/consultations.ts';
const row={id:1,mode:'VIDEO',status:'REQUESTED',requested_by_email:'private',payment_required:true};
test('keeps undated consultations without exposing emails',async()=>{
  const [entry]=await createConsultations(async()=>({status:200,data:{results:[row]}})).list();
  assert.equal(entry.date,null);assert.equal(entry.paymentRequired,true);
  assert.equal('requested_by_email' in entry,false);
});
test('checks response identity and path',async()=>{
  const service=createConsultations(async path=>({status:200,data:row}));
  assert.equal((await service.detail(1)).status,'REQUESTED');
  await assert.rejects(service.detail(2),/invalid-consultation/);
  await assert.rejects(service.detail(0),/invalid-id/);
});
test('missing consultation differs from empty list',async()=>{
  await assert.rejects(createConsultations(async()=>({status:404})).detail(1),/not-found/);
  assert.deepEqual(await createConsultations(async()=>({status:200,data:[]})).list(),[]);
});
