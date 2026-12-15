import test from 'node:test';
import assert from 'node:assert/strict';
import {callExit} from '../src/services/callExit.ts';

const waiting={interrupted:false,pending:false,hasCall:false,connected:false,incoming:false};
test('leaving preview never closes the appointment',()=>{
  assert.equal(callExit(waiting),'local');
  assert.equal(callExit({...waiting,incoming:true}),'reject');
});
test('requests in flight allow only confirmed local exit, never reject or end',()=>{
  for(const incoming of [true,false])for(const hasCall of [true,false]){
    assert.equal(callExit({...waiting,incoming,hasCall,pending:true}),'confirm-local');
  }
});
test('an unanswered outgoing appointment offers local exit alongside explicit closure',()=>{
  const dialing={...waiting,hasCall:true};
  assert.equal(callExit(dialing),'choose');
  assert.equal(callExit({...dialing,connected:true}),'confirm-end');
  assert.equal(callExit({...dialing,incoming:true}),'confirm-end');
});
test('back after interruption always stays local',()=>{
  for(const connected of [true,false]){
    assert.equal(callExit({...waiting,hasCall:true,connected,interrupted:true}),'local');
  }
});
