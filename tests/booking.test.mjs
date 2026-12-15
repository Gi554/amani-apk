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
