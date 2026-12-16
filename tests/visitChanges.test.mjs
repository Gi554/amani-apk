import test from 'node:test';
import assert from 'node:assert/strict';
import {createConsultations,createVisitChanges,canChangeVisit} from '../src/services/consultations.ts';

const row={id:7,mode:'AUDIO',status:'CONFIRMED',scheduled_for:'2099-04-06T12:00:00Z',
  payment_required:false,payment_status:'PAID',duration_minutes:30};
const item=await createConsultations(async()=>({status:200,data:row})).detail(7);
const current={detail:async()=>item};

test('only planned visits can be cancelled from the agenda',async()=>{
  for(const status of ['CANCELLED','COMPLETED','IN_PROGRESS','NO_SHOW','UNKNOWN']){
    assert.equal(canChangeVisit({...item,status}),false);
    await assert.rejects(createVisitChanges({detail:assert.fail},assert.fail).cancel({...item,status}),/invalid-visit/);
  }
});
test('cancel the selected appointment once without sending personal or billing data',async()=>{
  const calls=[];
  const service=createVisitChanges(current,async(path,body)=>{
    calls.push([path,body]);
    return {status:200,data:{...row,status:'CANCELLED'}};
  });
  const first=service.cancel(item);
  await assert.rejects(service.cancel(item),/visit-in-progress/);
  assert.equal((await first).status,'CANCELLED');
  assert.deepEqual(calls,[['/api/consultations/7/cancel/',{}]]);
});
test('a visit changed on another device needs new consent',async()=>{
  for(const patch of [{status:'IN_PROGRESS'},{date:null},{mode:'VIDEO'},{id:8},{paymentStatus:'PENDING'}]){
    const agenda={detail:async()=>({...item,...patch})};
    await assert.rejects(createVisitChanges(agenda,assert.fail).cancel(item),/visit-changed/);
  }
});
test('timeout and ambiguous cancellations never succeed or trigger a replay',async()=>{
  for(const reply of [null,{status:403},{status:200,data:row},{status:200,data:{...row,id:9,status:'CANCELLED'}}]){
    let calls=0;
    const service=createVisitChanges(current,async()=>{calls++;if(!reply)throw Error('offline');return reply;});
    await assert.rejects(service.cancel(item),/offline|visit-unconfirmed/);
    assert.equal(calls,1);
  }
});
