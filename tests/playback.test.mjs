import test from 'node:test';
import assert from 'node:assert/strict';
import {createPlayback} from '../src/services/playback.ts';
const clip={bytes:new Uint8Array([2,3]),mime:'audio/mp4'};
function setup(){
  const calls=[],states=[];
  const player=createPlayback({
    async prepare(token){calls.push('prepare');},
    async control(token,action,ms){
      calls.push(action);
      return {position:ms,duration:5000,playing:action==='play'};
    },
    async stop(){calls.push('stop');}
  },s=>states.push(s));
  return {player,calls,states};
}
test('plays one track, reports seconds, pauses and seeks without downloading again',async()=>{
  const {player,calls,states}=setup();
  await player.toggle('a',async()=>clip);
  assert.equal(states.at(-1).duration,5);
  await player.toggle('a',assert.fail);
  await player.seek('a',2.5);
  assert.equal(states.at(-1).position,2.5);
  await player.toggle('b',async()=>clip);
  player.stop();
  assert.deepEqual(calls,['prepare','play','pause','seek','stop','prepare','play','stop']);
});
test('leaving the screen pauses, then resumes in place without downloading again',async()=>{
  const {player,calls}=setup();
  await player.pause();
  await player.toggle('a',async()=>clip);
  await player.pause();
  await player.toggle('a',assert.fail);
  assert.deepEqual(calls,['prepare','play','pause','play']);
});
test('a pause requested while the player is busy is not lost',async()=>{
  const {player,calls,states}=setup();
  await player.toggle('a',async()=>clip);
  const reading=player.seek('a',1);
  await player.pause();
  await reading;
  assert.deepEqual(calls,['prepare','play','seek','pause']);
  assert.equal(states.at(-1).status,'paused');
});
test('a track that finishes loading behind another window waits in silence',async()=>{
  const {player,calls,states}=setup();
  const late=Promise.withResolvers();
  const request=player.toggle('a',()=>late.promise);
  await player.pause();
  late.resolve(clip);
  await request;
  assert.ok(!calls.includes('play'));
  assert.equal(states.at(-1).status,'paused');
  await player.toggle('a',assert.fail);
  assert.equal(states.at(-1).status,'playing');
});
test('a stale download cannot play after changing conversation or leaving',async()=>{
  const {player,calls}=setup();
  const late=Promise.withResolvers();
  const request=player.toggle('old',()=>late.promise);
  player.stop();
  late.resolve(clip);
  await request;
  assert.deepEqual(calls,['stop']);
});
test('rejects a document presented as a voice message and permits manual retry',async()=>{
  const {player,calls,states}=setup();
  await player.toggle('id',async()=>({...clip,mime:'application/pdf'}));
  assert.ok(states.at(-1).error);
  assert.ok(!calls.includes('play'));
  await player.toggle('id',async()=>clip);
  assert.equal(states.at(-1).status,'playing');
});
