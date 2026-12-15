import test from 'node:test';
import assert from 'node:assert/strict';
import {createVoiceRecorder,voiceLimitMs} from '../src/services/voiceRecorder.ts';
import {describeAttachment} from '../src/services/messaging.ts';

function setup(permission=async()=>true,overrides={}){
  const states=[],begun=[],deleted=[];
  const device={
    begin:async id=>{begun.push(id);},
    finish:async()=>({uri:'file:///cache/clip.m4a',size:500,durationMs:1200}),
    discard:async id=>{deleted.push(id);},
    ...overrides
  };
  const voice=createVoiceRecorder(device,permission,async()=> 'content://provider/clip.m4a',s=>states.push(s));
  return {voice,states,begun,deleted};
}

test('permission denial and stale permission results never start the microphone',async()=>{
  const denied=setup(async()=>false);
  await denied.voice.start();
  assert.equal(denied.states.at(-1).reason,'permission');
  assert.equal(denied.begun.length,0);
  const permission=Promise.withResolvers();
  const late=setup(()=>permission.promise);
  const start=late.voice.start();
  await late.voice.cancel();
  permission.resolve(true);
  await start;
  assert.equal(late.begun.length,0);
});

test('finish prepares a local preview, confirmation sends once through the attachment contract',async()=>{
  const {voice,states,begun,deleted}=setup();
  await Promise.all([voice.start(),voice.start()]);
  assert.equal(begun.length,1);
  assert.equal(await voice.sendConfirmed(assert.fail),false);
  await voice.finish();
  assert.equal(states.at(-1).phase,'ready');
  assert.equal(states.at(-1).clip.durationMs,1200);
  const sending=voice.sendConfirmed(async clip=>{
    assert.equal(describeAttachment(clip).kind,'AUDIO');
    assert.equal(clip.type,'audio/mp4');
    return true;
  });
  assert.equal(await voice.sendConfirmed(assert.fail),false);
  assert.equal(await sending,true);
  assert.deepEqual(deleted,begun);
  assert.equal(states.at(-1).phase,'idle');
});

test('cancel during finalization prevents a late preview',async()=>{
  const deferred=Promise.withResolvers();
  const {voice,states,deleted,begun}=setup(undefined,{finish:()=>deferred.promise});
  await voice.start();
  const finishing=voice.finish();
  await voice.cancel();
  deferred.resolve({uri:'file:///cache/a.m4a',size:10,durationMs:2000});
  await finishing;
  assert.equal(states.at(-1).phase,'idle');
  assert.deepEqual(deleted,begun);
});

test('invalid recordings are discarded and cannot be sent',async()=>{
  for(const size of [0,10*1024*1024+1]){
    const {voice,states,deleted}=setup(undefined,{finish:async()=>({size,durationMs:300})});
    await voice.start();
    await voice.finish();
    assert.equal(states.at(-1).reason,'capture');
    assert.equal(deleted.length,1);
    assert.equal(await voice.sendConfirmed(assert.fail),false);
  }
});

test('the timer stops recording without sending, ambiguous sends are never retried',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const {voice,states,deleted}=setup();
  await voice.start();
  t.mock.timers.tick(voiceLimitMs);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(states.at(-1).phase,'ready');
  assert.equal(await voice.sendConfirmed(async()=>{throw Error('offline');}),false);
  assert.equal(states.at(-1).reason,'unconfirmed');
  assert.equal(deleted.length,1);
  assert.equal(await voice.sendConfirmed(assert.fail),false);
});
