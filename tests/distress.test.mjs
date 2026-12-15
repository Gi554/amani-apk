import test from 'node:test';
import assert from 'node:assert/strict';
import { createDistress } from '../src/services/distress.ts';
test('requires an explicit action and never triggers twice on a double tap',async()=>{
  let hits=0;
  const api=createDistress(null,async()=>{hits++;return {status:201,data:{alert_id:7,status:'PENDING'}}});
  await assert.rejects(api.request(false),/confirmation/);
  const first=api.request(true);
  await assert.rejects(api.request(true),/in-progress/);
  assert.equal((await first).state,'PENDING');assert.equal(hits,1);
});
test('distinguishes unavailable and unknown delivery without retrying',async()=>{
  const api=createDistress(null,async()=>({status:503,data:{error:"Aucun accompagnant n'est disponible pour le moment.",emergency_contacts:['unverified']}}));
  assert.deepEqual(await api.request(true),{state:'unavailable'});
  await assert.rejects(createDistress(null,async()=>{throw Error()}).request(true),/unconfirmed/);
});
test('only acknowledges the tracked alert and escalates on explicit request',async()=>{
  const reply={status:200,data:{alert_id:7,status:'ACKNOWLEDGED'}};
  const api=createDistress(async()=>reply,async path=>{assert.equal(path,'/api/patients/distress/7/escalate/');return reply});
  await assert.rejects(api.follow(8),/unconfirmed/);
  await assert.rejects(api.escalate(7,false),/confirmation/);
  assert.equal((await api.escalate(7,true)).state,'ACKNOWLEDGED');
});
