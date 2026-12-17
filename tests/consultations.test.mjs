import test from 'node:test';
import assert from 'node:assert/strict';
import { createConsultations } from '../src/services/consultations.ts';
const row={id:1,mode:'VIDEO',status:'REQUESTED',requested_by_email:'private',payment_required:true};
test('agenda includes later appointments, merges overlaps and never follows server URLs',async()=>{
  const paths=[];
  const list=createConsultations(async path=>{
    paths.push(path);
    return {status:200,data:paths.length===1?
      {count:2,results:[row],next:'https://other.invalid/page'}:
      {count:2,results:[{...row,status:'CANCELLED'},{...row,id:2,status:'CONFIRMED'}]}};
  });
  const result=await list.list();
  assert.deepEqual(paths,['/api/consultations/','/api/consultations/?page=2']);
  assert.deepEqual(result.map(item=>[item.id,item.status]),[[1,'CANCELLED'],[2,'CONFIRMED']]);
});
test('agenda never presents partial, looping or malformed responses as complete',async()=>{
  for(const second of [{status:503},{status:200,data:{results:[row],next:'again'}},
    {status:200,data:{count:2,results:[]}},{status:200,data:[{...row,id:-1}]}]){
    let count=0;
    const agenda=createConsultations(async()=>++count===1?{status:200,data:{results:[row],next:'more'}}:second);
    await assert.rejects(agenda.list(),/agenda-|invalid-consultation/);
    assert.equal(count,2);
  }
});
test('an interrupted agenda read cannot start a later page',async()=>{
  const c=new AbortController();
  let reads=0;
  const list=createConsultations(async()=>{reads++;c.abort();return {status:200,data:{results:[row],next:'more'}};});
  await assert.rejects(list.list(c.signal),/cancelled/);
  await assert.rejects(list.list(c.signal),/cancelled/);
  assert.equal(reads,1);
});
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
