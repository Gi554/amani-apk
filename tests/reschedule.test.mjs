import test from 'node:test';
import assert from 'node:assert/strict';
import {createConsultations,createVisitChanges,canMoveVisit,isAlternative} from '../src/services/consultations.ts';
import {createAvailability} from '../src/services/availability.ts';

const original={id:4,status:'CONFIRMED',mode:'AUDIO',scheduled_for:'2099-01-03T10:00:00Z',
  availability_slot:3,payment_required:true,connection_detail:{professional_id:6,professional_detail:{user_id:42}}};
const slot={id:8,professional:6,start:'2099-01-05T10:00:00Z',end:'2099-01-05T10:40:00Z'};
const moved={...original,status:'REQUESTED',scheduled_for:slot.start,availability_slot:8};
const agenda=createConsultations(async()=>({status:200,data:original}));
const item=await agenda.detail(4);

test('move uses only the new slot of the original specialist and keeps the consultation ID',async()=>{
  assert.equal(item.professionalId,6);
  const slots=await createAvailability(async path=>{
    assert.equal(path,'/api/availability-slots/?professional=6&status=AVAILABLE');
    return {status:200,data:[6,42].map(professional=>({id:8,professional,status:'AVAILABLE',
      starts_at:slot.start,ends_at:slot.end}))};
  })(String(item.professionalId));
  assert.deepEqual(slots.filter(s=>isAlternative(item,s)),[slot]);
  const calls=[];
  const api=createVisitChanges(agenda,async(path,body)=>{
    calls.push([path,body]);
    return {status:200,data:moved};
  });
  const first=api.reschedule(item,slot);
  await assert.rejects(api.cancel(item),/visit-in-progress/);
  await assert.rejects(api.reschedule(item,slot),/visit-in-progress/);
  const saved=await first;
  assert.equal(saved.status,'REQUESTED');
  assert.equal(saved.mode,'AUDIO');
  assert.deepEqual(calls,[['/api/consultations/4/reschedule/',{availability_slot:8}]]);
});
test('blocks unrelated, old or expired slots and stale visits before sending',async()=>{
  const api=createVisitChanges(agenda,assert.fail);
  assert.equal(canMoveVisit({...item,professionalId:undefined}),false);
  for(const patch of [{id:3},{id:0},{start:item.date},{start:'2000-01-01'},{professional:42}]){
    await assert.rejects(api.reschedule(item,{...slot,...patch}),/invalid-slot/);
  }
  await assert.rejects(api.reschedule({...item,slotId:2},slot),/visit-changed/);
});
test('identifies a slot taken in the meantime without silently attempting another',async()=>{
  const calls=[];
  const api=createVisitChanges(agenda,async path=>{
    calls.push(path);
    return {status:400,data:{error:'This slot is not available.'}};
  });
  await assert.rejects(api.reschedule(item,slot),/slot-conflict/);
  assert.equal(calls.length,1);
});
test('a different date, mode, specialist, visit, slot or status cannot confirm a move',async()=>{
  for(const patch of [{scheduled_for:original.scheduled_for},{mode:'VIDEO'},{id:3},{availability_slot:2},
    {connection_detail:{professional_id:2}},{status:'CANCELLED'}]){
    const api=createVisitChanges(agenda,async()=>({status:200,data:{...moved,...patch}}));
    await assert.rejects(api.reschedule(item,slot),/visit-unconfirmed/);
  }
});
