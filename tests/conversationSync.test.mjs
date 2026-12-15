import test from 'node:test';
import assert from 'node:assert/strict';
import {syncConversation} from '../src/services/conversationSync.ts';
test('coalesces overlapping events, resyncs and stops on exit',async()=>{
  let emit,calls=0,stops=0;
  const gate=Promise.withResolvers(),states=[];
  const subscription=syncConversation((id,listener)=>{emit=listener;return ()=>stops++;},'demo',
    async()=>{calls++;await gate.promise;},value=>states.push(value));
  try{
    emit('connected');emit('message.created');emit('message.read');
    assert.equal(calls,1);
    gate.resolve();
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(calls,2);
    emit('disconnected');emit('unavailable');
    assert.deepEqual(states,[false,true,false]);
  }finally{subscription.stop();}
  emit('message.created');subscription.stop();
  assert.equal(stops,1);assert.equal(calls,2);
});
