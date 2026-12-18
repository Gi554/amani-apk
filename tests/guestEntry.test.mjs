import test from 'node:test';
import assert from 'node:assert/strict';
import {firstQuestion} from '../src/navigation/orientation.ts';
import {entryPage,guestMemory,guestDestination} from '../src/services/guestEntry.ts';

test('only a single device flag survives the visit, isolated by environment',async()=>{
  const data=new Map();
  const store={getItemAsync:async key=>data.get(key),setItemAsync:async(k,v)=>data.set(k,v)};
  const first=guestMemory(store,'test');
  assert.equal(await first.read(),false);
  await first.mark({needs:['private'],intensity:'high'});
  assert.deepEqual([...data],[['amani.test.orientation.seen.v1','1']]);
  assert.equal(await guestMemory(store,'test').read(),true);
  assert.equal(await guestMemory(store,'production').read(),false);
});
test('a broken store never blocks guest navigation',async()=>{
  const fail=async()=>{throw Error('unavailable')};
  const memory=guestMemory({getItemAsync:fail,setItemAsync:fail},'test');
  assert.equal(await memory.read(),false);
  await memory.mark();
  assert.equal(await memory.read(),true);
});
test('restored accounts never enter onboarding and returning guests see today',()=>{
  assert.equal(entryPage(true,false),'dashboard');
  assert.equal(entryPage(true,true),'dashboard');
  assert.equal(entryPage(false,true),'today');
  assert.equal(entryPage(false,false),'welcome');
});
test('guest tabs never restart the questions or immediately force login',()=>{
  assert.equal(guestDestination('today'),'today');
  assert.equal(guestDestination('talk'),'home');
  assert.equal(guestDestination('breathe'),'calm');
  assert.equal(guestDestination('journal'),'account-required');
});

test('the first question only requests a language where there is a choice',()=>{
  assert.equal(firstQuestion(1),'needs');
  assert.equal(firstQuestion(2),'language');
});
