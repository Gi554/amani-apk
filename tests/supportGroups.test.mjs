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
