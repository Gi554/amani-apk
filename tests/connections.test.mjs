import test from 'node:test';
import assert from 'node:assert/strict';
import {createConnections} from '../src/services/connections.ts';
const row={id:8,status:'PENDING',professional_id:4,professional_detail:{user_id:22,first_name:'Demo',email:'private'},
  is_active:true,created_at:'2026-01-02'};
const profile={status:200,data:{id:4,slug:'demo'}};
const get=async path=>path.includes('/profiles/')?profile:{status:200,data:[row]};
test('reuses an active request and rejects a mismatched profile',async()=>{
  const api=createConnections(get,async()=>assert.fail());
  const saved=await api.request('demo');
  assert.equal(saved.id,8);assert.ok(!JSON.stringify(saved).includes('private'));
  await assert.rejects(api.request('another'),/wrong-profile/);
  await assert.rejects(api.discussion(saved,'10'),/not-linked/);
});
test('uses profile ID to request once and verifies the outcome of cancellation',async()=>{
  const api=createConnections(async path=>path.includes('/profiles/')?profile:{status:200,data:[]},async(path,body)=>{
    if(path.endsWith('/cancel/'))return {status:200,data:{...row,id:9,is_active:false,status:'CANCELLED'}};
    assert.deepEqual(body,{professional:4});return {status:201,data:row};
  });
  const first=api.request('demo');
  await assert.rejects(api.request('demo'),/busy/);
  await assert.rejects(api.change(await first,'cancel'),/unconfirmed/);
});
test('selects only the private thread for the two correct accounts',async()=>{
  const thread={id:'00000000-0000-0000-0000-000000000001',participants:[{id:10},{id:22}],type:'PRIVATE'};
  const api=createConnections(async()=>({status:200,data:[{...thread,type:'GROUP'}]}),async(path,body)=>{
    assert.deepEqual(body,{type:'PRIVATE',participant_ids:[22]});
    return {status:201,data:thread};
  });
  assert.equal(await api.discussion({active:true,user:22,status:'ACCEPTED',id:8},'10'),thread.id);
});

test('only active established links enable the journal sharing option',async()=>{
  for(const [status,is_active,expected] of [
    ['PENDING',true,false],['ACCEPTED',false,false],['CLOSED',true,false],
    ['ACCEPTED',true,true],['SYSTEM_LINKED',true,true],['EMERGENCY',true,true]
  ]){
    const service=createConnections(async()=>({status:200,data:[{...row,status,is_active}]}),assert.fail);
    assert.equal(await service.hasActiveLink(),expected);
  }
});

test('an active emergency link takes precedence over the usual directory after quota exhaustion',async()=>{
  const check=records=>createConnections(async()=>({status:200,data:records}),assert.fail).continuation('22');
  const active={...row,status:'ACCEPTED'};
  const urgent={...row,id:9,status:'EMERGENCY'};
  assert.equal(await check([urgent]),'help');
  assert.equal(await check([active,urgent]),'help');
  assert.equal(await check([active,{...urgent,is_active:false}]),'directory');
  assert.equal(await check([row]),'unknown');
  assert.equal(await check([{...active,professional_detail:{user_id:23}}]),'unknown');
});
