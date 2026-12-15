import test from 'node:test';
import assert from 'node:assert/strict';
import { createSupportGroups } from '../src/services/supportGroups.ts';
const id='00000000-0000-0000-0000-000000000001';
const n={kind:'SUPPORT_GROUP_SESSION_STARTED',groupId:4,conversationId:id};
test('requires both a session notice and an accessible group',async()=>{
  const load=createSupportGroups(async()=>({status:200,data:[{type:'GROUP',id,name:'Demo'},{type:'GROUP',id:'other'}]}));
  assert.deepEqual(await load([n,n]),[{groupId:4,conversationId:id,name:'Demo'}]);
});
test('discards deleted or private threads',async()=>{
  const load=createSupportGroups(async()=>({status:200,data:[{type:'DIRECT',id},{type:'GROUP',id,deleted_at:'today'}]}));
  assert.deepEqual(await load([n]),[]);
});
test('no access request without matching notices',async()=>{
  assert.deepEqual(await createSupportGroups(async()=>assert.fail())([{...n,kind:'OTHER'}]),[]);
});

test('reads live status only from a matching active group',async()=>{
  const row={id:4,is_archived:false,is_live:false,title:'Example',capacity:6,members_count:2,
    conversation:{id,type:'GROUP'}};
  const {createGroupDetail}=await import('../src/services/supportGroups.ts');
  const detail=createGroupDetail(async path=>{
    assert.equal(path,'/api/support-groups/4/');
    return {status:200,data:row};
  });
  assert.equal((await detail(n)).live,false);
  row.is_live=true;
  assert.equal((await detail(n)).live,true);
  row.is_archived=true;
  await assert.rejects(detail(n),/unavailable/);
  row.is_archived=false;
  row.conversation.id='another';
  await assert.rejects(detail(n),/unavailable/);
});

test('leaving requires a group identifier, a single post and server confirmation',async()=>{
  const {createGroupExit}=await import('../src/services/supportGroups.ts');
  let calls=0;
  const leave=createGroupExit(async(path,body)=>{
    assert.equal(path,'/api/messaging/'+id+'/leave/');
    assert.deepEqual(body,{});
    calls++;return {status:200,data:{message:'ok'}};
  });
  await assert.rejects(leave('../'),/invalid/);
  const one=leave(id);
  await assert.rejects(leave(id),/invalid/);
  await one;assert.equal(calls,1);
  await assert.rejects(createGroupExit(async()=>({status:403}))(id),/unconfirmed/);
});
test('group authors use display names without exposing fallback emails',async()=>{
  const {createGroupDetail}=await import('../src/services/supportGroups.ts');
  const detail=createGroupDetail(async()=>({status:200,data:{id:4,title:'Demo',members_count:2,
    capacity:4,is_live:false,is_archived:false,conversation:{id,type:'GROUP',participants:[
      {id:1,profile:{display_name:'Lune'}},{id:2,profile:{display_name:'demo@example.org'}}]}}}));
  assert.deepEqual((await detail(n)).participants,[{id:'1',name:'Lune'},{id:'2',name:''}]);
});
