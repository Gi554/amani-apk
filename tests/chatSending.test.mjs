import test from 'node:test';
import assert from 'node:assert/strict';
import {chatSending} from '../src/services/chatSending.ts';

const ready = {loading:false,error:null,professional:'1',quota:{remaining:1,unlocked:false}};

test('a previous quota cannot enable sending during reload or after history failure',()=>{
  const pending=chatSending({...ready,loading:true});
  assert.ok(pending.paused);
  assert.equal(pending.canSend,false);
  assert.equal(pending.canRetry,false);
  const failed=chatSending({...ready,error:'offline'});
  assert.equal(failed.canSend,false);
  assert.equal(failed.canRetry,true);
});

test('missing quota only pauses conversations requiring a quota',()=>{
  const missing=chatSending({...ready,quota:null});
  assert.match(missing.paused,/Limite/);
  assert.equal(missing.canRetry,true);
  assert.equal(missing.canSend,false);
  assert.equal(chatSending({...ready,professional:null,quota:null}).canSend,true);
  assert.deepEqual(chatSending(ready),{paused:null,canSend:true,canRetry:false});
});

test('an exhausted quota uses the dedicated continuation action unless unlocked',()=>{
  for(const unlocked of [true,false]){
    const state=chatSending({...ready,quota:{unlocked,remaining:0}});
    assert.equal(state.canSend,unlocked);
    assert.equal(state.paused,null);
    assert.equal(state.canRetry,false);
  }
});
