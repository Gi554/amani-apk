import test from 'node:test';
import assert from 'node:assert/strict';
import {watchVoiceFocus} from '../src/services/voiceFocus.ts';
import {createVoiceRecorder} from '../src/services/voiceRecorder.ts';

function setup(){
  const handlers=new Map(),states=[],commands=[];
  const events={addEventListener(event,fn){
    handlers.set(event,fn);
    return {remove:()=>handlers.delete(event)};
  }};
  const recorder=createVoiceRecorder({
    begin:async()=>commands.push('begin'),
    finish:async()=>{commands.push('finish');return {uri:'file:///demo',size:400,durationMs:700};},
    monitor:async(id,action)=>commands.push(action),
    discard:async()=>commands.push('discard')
  },async()=>true,async()=>'content://preview/clip',state=>states.push(state));
  const guard=watchVoiceFocus(events,recorder.hold,()=>commands.push('pause'));
  return {guard,recorder,commands,states,handlers};
}

test('an overlay finalizes capture once, preserves the preview and never resumes recording',async()=>{
  const {guard,recorder,commands,states,handlers}=setup();
  await recorder.start();
  handlers.get('blur')();
  assert.equal(guard.active(),false);
  await recorder.hold();
  await new Promise(resolve=>setImmediate(resolve));
  handlers.get('focus')();
  assert.equal(guard.active(),true);
  assert.equal(states.at(-1).phase,'ready');
  assert.deepEqual(commands,['begin','pause','finish']);
  handlers.get('blur')();
  assert.deepEqual(commands.slice(-2),['pause','stop']);
  assert.equal(states.at(-1).phase,'ready');
  guard.stop();
  assert.equal(handlers.size,0);
  await recorder.cancel();
});

test('a quick blur and focus cannot authorize a delayed send',()=>{
  const {guard,handlers}=setup();
  const attempt=guard.ticket();
  handlers.get('blur')();
  handlers.get('focus')();
  assert.equal(attempt(),false);
  const next=guard.ticket();
  assert.equal(next(),true);
  guard.stop();
  assert.equal(next(),false);
});
