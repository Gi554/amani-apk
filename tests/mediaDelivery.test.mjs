import test from 'node:test';
import assert from 'node:assert/strict';
import {createMediaDelivery} from '../src/services/mediaDelivery.ts';
import {createMessaging} from '../src/services/messaging.ts';
import {createVoiceRecorder} from '../src/services/voiceRecorder.ts';

const clip={uri:'content://provider/demo',type:'audio/mp4',size:300};
const active=()=>true;
const lost=async()=>{throw Error('offline');};

test('uncertain send requires consent for the same media even with a fresh descriptor',async()=>{
  const media=createMediaDelivery();
  await assert.rejects(media.deliver(clip,active,assert.fail,lost),/offline/);
  assert.equal(await media.deliver({...clip},active,async()=>false,assert.fail),null);
  assert.equal(await media.deliver({...clip,uri:clip.uri+'2'},active,assert.fail,async()=>1),1);
  assert.equal(await media.deliver({...clip},active,async()=>true,async()=>2),2);
  assert.equal(await media.deliver(clip,active,assert.fail,async()=>3),3);
});

test('interruptions, revoked access and double taps during confirmation cannot issue an upload',async()=>{
  for(const interrupt of [true,false]){
    let readable=true;
    const media=createMediaDelivery(),answer=Promise.withResolvers();
    await assert.rejects(media.deliver(clip,active,assert.fail,lost));
    const first=media.deliver(clip,()=>readable,()=>answer.promise,assert.fail);
    assert.equal(await media.deliver(clip,active,assert.fail,assert.fail),null);
    if(interrupt)media.interrupt();else readable=false;
    answer.resolve(true);
    assert.equal(await first,null);
    assert.equal(await media.deliver(clip,active,async()=>false,assert.fail),null);
  }
});

test('an upload already accepted survives an interruption and quota refusal is definitive',async()=>{
  const media=createMediaDelivery(),reply=Promise.withResolvers();
  const result=media.deliver(clip,active,assert.fail,()=>reply.promise);
  media.interrupt();
  reply.resolve('accepted');
  assert.equal(await result,'accepted');
  await assert.rejects(media.deliver(clip,active,assert.fail,async()=>{throw Error('chat-limit-reached');}));
  assert.equal(await media.deliver(clip,active,assert.fail,async()=>1),1);
});

test('leaving during preview stop retains the voice clip without transmission',async()=>{
  const media=createMediaDelivery(),stop=Promise.withResolvers(),states=[];
  const recorder=createVoiceRecorder({
    begin:async()=>{},monitor:()=>stop.promise,discard:async()=>{},
    finish:async()=>({uri:'file:///demo',size:300,durationMs:900})
  },async()=>true,async()=>clip.uri,s=>states.push(s));
  await recorder.start();
  await recorder.finish();
  const valid=media.ticket();
  const result=recorder.sendConfirmed(async()=>valid()?assert.fail():false);
  media.interrupt();
  stop.resolve({});
  assert.equal(await result,false);
  assert.equal(states.at(-1).phase,'ready');
  assert.equal(await recorder.sendConfirmed(async()=>true),true);
});

test('only a matching attachment receipt clears the preview',async()=>{
  const id='00000000-0000-0000-0000-000000000001';
  const receipt={conversation:id,id:'00000000-0000-0000-0000-000000000002',type:'AUDIO',
    created_at:'2026-01-01',file:'/demo',sender_id:4};
  const service=patch=>createMessaging(null,async()=>({status:201,data:{...receipt,...patch}}));
  for(const patch of [{sender_id:2},{sender_id:null},{file:'  '}]){
    await assert.rejects(service(patch).send(id,clip,'4'),/unconfirmed-file/);
  }
  assert.equal((await service({}).send(id,clip,'4')).id,receipt.id);
});
