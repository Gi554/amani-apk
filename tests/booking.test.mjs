import test from 'node:test';
import assert from 'node:assert/strict';
import { createBooking } from '../src/services/booking.ts';
const slot={id:4,professional:2};
test('sends no client-side price or time, keeps requested separate from confirmed',async()=>{
  const book=createBooking(async(path,payload)=>{
    assert.equal(path,'/api/consultations/');
    assert.deepEqual(payload,{professional:2,availability_slot:4,mode:'VIDEO'});
    return {status:201,data:{id:1,status:'REQUESTED',availability_slot:4}};
  });
  assert.equal((await book(slot,'VIDEO')).confirmed,false);
});
test('a 201 must identify a valid matching reservation before showing success',async()=>{
  const result={id:7,availability_slot:4,status:'CONFIRMED',mode:'VIDEO',professional:2};
  for(const patch of [{id:0},{id:2.5},{mode:'CHAT'},{professional:9},{connection_detail:{professional_id:3}},
    {status:'CANCELLED'},{status:'UNKNOWN'},{availability_slot:12}]){
    const book=createBooking(async()=>({status:201,data:{...result,...patch}}));
    await assert.rejects(book(slot,'VIDEO'),/check-agenda/);
  }
  assert.equal((await createBooking(async()=>({status:201,data:result}))(slot,'VIDEO')).confirmed,true);
});
test('gateway errors and unexpected success codes require agenda verification',async()=>{
  for(const status of [200,202,204,408,500,502,503]){
    let requests=0;
    const book=createBooking(async()=>{requests++;return {status,data:null};});
    await assert.rejects(book(slot,'CHAT'),/check-agenda/);
    assert.equal(requests,1);
  }
});
test('blocks double taps and releases the lock after conflict',async()=>{
  const book=createBooking(async()=>({status:409}));
  const first=book(slot,'CHAT');
  await Promise.all([assert.rejects(first,/slot-conflict/),assert.rejects(book(slot,'CHAT'),/booking-in-progress/)]);
  await assert.rejects(book(slot,'AUDIO'),/slot-conflict/);
});
test('refuses invalid identifiers and ambiguous success',async()=>{
  const book=createBooking(async()=>({status:201,data:null}));
  await assert.rejects(book({...slot,id:-1},'VIDEO'),/invalid-booking/);
  await assert.rejects(book(slot,'AUDIO'),/check-agenda/);
});
