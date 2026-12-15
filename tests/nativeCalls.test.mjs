import test from 'node:test';
import assert from 'node:assert/strict';
import {signalQueue} from '../src/services/signalQueue.ts';
import {canJoin,createConsultations} from '../src/services/consultations.ts';

test('buffers early ICE via repeated history and only applies each remote signal once',async()=>{
  const log=[];
  const apply=signalQueue(8,false,{
    describe:async(type,sdp)=>log.push([type,sdp]),
    candidate:async c=>log.push(c.candidate)
  });
  const ice={sender:8,id:'one',kind:'ice_candidate',data:{candidate:'a'}};
  const offer={sender:8,id:'two',kind:'offer',data:{type:'offer',sdp:'demo'}};
  await apply([ice,{...offer,sender:4}]);
  assert.deepEqual(log,[]);
  const rows=[ice,offer,{...ice,id:'three',sender:4}];
  await apply(rows);await apply(rows);
  assert.deepEqual(log,[['offer','demo'],'a']);
});

test('caller only accepts the expected answer',async()=>{
  const apply=signalQueue(7,true,{describe:async()=>assert.fail(),candidate:async()=>assert.fail()});
  await assert.rejects(apply([{kind:'answer',sender:7,data:{type:'offer',sdp:'demo'}}]),/invalid-description/);
});

test('appointment uses the specialist user ID and server time window',async()=>{
  const row={id:3,status:'CONFIRMED',mode:'VIDEO',scheduled_for:'2026-03-04T12:00:00Z',
    payment_required:false,duration_minutes:30,connection_detail:{professional_detail:{id:3,user_id:42}}};
  const api=createConsultations(async()=>({status:200,data:row}));
  const item=await api.detail(3);
  const start=Date.parse(row.scheduled_for);
  assert.equal(item.receiver,42);
  assert.ok(canJoin(item,start-600000));
  assert.ok(!canJoin(item,start-600001));
  assert.ok(!canJoin(item,start+1800001));
  assert.ok(!canJoin({...item,mode:'CHAT'},start));
  assert.ok(!canJoin({...item,status:'REQUESTED'},start));
  row.payment_required=true;
  assert.ok(!canJoin(await api.detail(3),start));
  delete row.payment_required;
  assert.ok(!canJoin(await api.detail(3),start));
});

test('late device permissions cannot restart capture after pause or hang-up',async()=>{
  const {captureGuard}=await import('../src/services/captureGuard.ts');
  for(const device of ['audio','video']){
    const guard=captureGuard();
    const pending=Promise.withResolvers();
    let releases=0;
    const capture=guard.acquire(device,()=>pending.promise,async()=>assert.fail());
    await guard.acquire(device,()=>assert.fail(),async()=>assert.fail());
    guard.invalidate();
    pending.resolve({release(){releases++;}});
    await capture;
    assert.equal(releases,1);
    let resumed=false;
    await guard.acquire(device,async()=>({release(){}}),async()=>{resumed=true;});
    assert.equal(resumed,true);
  }
});
