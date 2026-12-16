import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptsCalls,afterRoom} from '../src/services/callRouting.ts';
const pages=(...kinds)=>kinds.map(kind=>({kind}));

test('calls reach someone waiting on the help page, never over a text, a payment or another call',()=>{
  for(const kind of ['help','grounding','agenda','account','avatar'])assert.equal(acceptsCalls(pages('account',kind)),true);
  assert.equal(acceptsCalls([]),true);
  for(const kind of ['room','login','reflection','identity','data','payment','payments','slots','unknown'])
    assert.equal(acceptsCalls(pages('help',kind)),false);
});
test('a missed or declined call gives the covered page back',()=>{
  const covered=pages('account','help');
  assert.deepEqual(afterRoom([...covered,{kind:'room'}],true,false),covered);
  assert.deepEqual(afterRoom(pages('room'),true,false),[]);
  assert.deepEqual(afterRoom(pages('help','room'),true,true),pages('after'));
  assert.deepEqual(afterRoom(pages('agenda','appointment','room'),false,false),pages('agenda'));
});
