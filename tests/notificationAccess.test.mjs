import test from 'node:test';
import assert from 'node:assert/strict';
import {notificationAccess,notificationTarget} from '../src/services/notificationAccess.ts';

test('leaving the foreground invalidates a late notification even after returning',()=>{
  const access=notificationAccess();
  const first=access.request();
  assert.equal(first(),true);
  access.invalidate();
  const second=access.request();
  assert.equal(first(),false);
  assert.equal(second(),true);
  access.invalidate();
  assert.equal(second(),false);
});

test('notifications can only open known screens or protected details',()=>{
  assert.equal(notificationTarget('APPOINTMENT_CONFIRMED'),'agenda');
  assert.equal(notificationTarget('SUPPORT_GROUP_INVITATION'),'groups');
  assert.equal(notificationTarget('MESSAGE'),'talk');
  assert.equal(notificationTarget('OTHER'),'detail');
});
