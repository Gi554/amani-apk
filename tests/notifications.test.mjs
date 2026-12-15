import test from 'node:test';
import assert from 'node:assert/strict';
import { createNotifications } from '../src/services/notifications.ts';
const n={id:1,notification_type:'SUPPORT_GROUP_SESSION_STARTED',is_read:false,actor_email:'private',
  data:{conversation_id:'demo',support_group_id:3,extra:'private'}};
test('maps only required notification details',async()=>{
  const [row]=await createNotifications(async()=>({status:200,data:[n]})).list();
  assert.equal(row.groupId,3);assert.equal(row.conversationId,'demo');
  assert.equal('actor_email' in row,false);assert.equal('data' in row,false);
});
test('requires read confirmation and matching ID',async()=>{
  const api=createNotifications(null,async()=>({status:200,data:{...n,is_read:true}}));
  assert.equal((await api.markRead(1)).read,true);
  await assert.rejects(api.markRead(2),/mark-failed/);
});
test('zero updated is valid',async()=>{
  const api=createNotifications(null,async path=>{assert.equal(path,'/api/notifications/mark_all_read/');return {status:200,data:{updated:0}}});
  assert.equal(await api.markAllRead(),0);
});
