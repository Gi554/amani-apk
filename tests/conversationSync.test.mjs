import test from 'node:test';
import assert from 'node:assert/strict';
import {syncConversation} from '../src/services/conversationSync.ts';
const settle=()=>new Promise(resolve=>setImmediate(resolve));
test('failed reads back off even with an open socket, then reset after success',async t=>{
  t.mock.timers.enable({apis:['setTimeout','setInterval']});
  let calls=0,emit;
  const sync=syncConversation((id,listener)=>{emit=listener;return ()=>{};},'demo',
    async()=>{calls++;if(calls===2)throw Error('offline');return calls===6;},()=>{});
  try{
    emit('connected');
    await settle();
    assert.equal(calls,2);
    for(const delay of [2000,4000,8000,15000]){
      const before=calls;
      t.mock.timers.tick(delay-1);await settle();
      assert.equal(calls,before);
      t.mock.timers.tick(1);await settle();
      assert.equal(calls,before+1);
    }
    t.mock.timers.tick(15000);await settle();
    assert.equal(calls,6);
    await sync.refresh();
    t.mock.timers.tick(2000);await settle();
    assert.equal(calls,8);
    sync.stop();
    t.mock.timers.tick(60000);await settle();
    assert.equal(calls,8);
  }finally{sync.stop();}
});

test('a successful manual refresh cancels the scheduled recovery',async t=>{
  t.mock.timers.enable({apis:['setTimeout','setInterval']});
  let calls=0;
  const sync=syncConversation(()=>()=>{},'demo',async()=>++calls>1,()=>{});
  try{
    await settle();
    await sync.refresh();
    t.mock.timers.tick(3000);await settle();
    assert.equal(calls,2);
  }finally{sync.stop();}
});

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
