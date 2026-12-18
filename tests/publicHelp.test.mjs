import test from 'node:test';
import assert from 'node:assert/strict';
import {publicContacts,publicDialer} from '../src/services/publicHelp.ts';

test('medical help identifies its country and only opens after confirmation',async()=>{
  const calls=[];
  assert.match(publicContacts[0].label,/Bénin.*SAMU/);
  const confirm=publicDialer(publicContacts[0].number,async uri=>calls.push(uri),assert.fail);
  assert.deepEqual(calls,[]);
  await confirm();
  assert.deepEqual(calls,['tel:112']);
});
test('unlisted numbers cannot be opened',()=>{
  for(const value of ['','112#','112,1','tel:112','000'])assert.equal(publicDialer(value,assert.fail,assert.fail),undefined);
});
test('no dialer gives a manual fallback',async()=>{
  let shown=false;
  await publicDialer('112',async()=>{throw Error('no phone')},()=>shown=true)();
  assert.ok(shown);
});
