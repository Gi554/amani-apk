import test from 'node:test';
import assert from 'node:assert/strict';
import {createPreferences} from '../src/services/notificationPreferences.ts';
const data={appointment_updates:true,appointment_reminders:false,message_notifications_enabled:true,
  emotional_checkin_reminders_enabled:false,email_enabled:false};
test('changes only the selected channel and checks the saved response',async()=>{
  const api=createPreferences(async()=>({status:200,data}),async(path,body)=>{
    assert.equal(path,'/api/notifications/preferences/');
    assert.deepEqual(body,{email_enabled:false});
    return {status:200,data};
  });
  assert.equal((await api.load()).messages,true);
  assert.equal((await api.change({email:false})).email,false);
  await assert.rejects(api.change({email:true,messages:true}),/invalid-change/);
  await assert.rejects(api.change({push:true}),/invalid-change/);
});
test('does not invent preferences or assume a change was saved',async()=>{
  const api=createPreferences(async()=>({status:200,data:{}}),async()=>({status:200,data}));
  await assert.rejects(api.load(),/invalid-preferences/);
  await assert.rejects(api.change({email:true}),/not-saved/);
});
