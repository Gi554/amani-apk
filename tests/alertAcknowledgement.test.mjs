import test from 'node:test';
import assert from 'node:assert/strict';
import {createCallEvents} from '../src/services/liveChat.ts';
import {createDistress} from '../src/services/distress.ts';
import {supportSession} from '../src/services/supportSession.ts';

const tick=()=>new Promise(resolve=>setImmediate(resolve));
const reply=(status='PENDING',id=7)=>({status:200,data:{alert_id:id,status,professional:{display_name:'Example'}}});
async function open(read){
  const socket={close(){}},states=[],checks=[];
  let posts=0;
  const feed=createCallEvents(async()=>({status:200,data:{ticket:'demo'}}),'https://demo.invalid',()=>socket);
  const session=supportSession(createDistress(async(path,signal)=>{
    checks.push({path,signal});
    return read(checks.length);
  },async()=>{posts++;return reply();}),s=>states.push(s));
  const stop=feed(()=>assert.fail('unexpected call event'));
  const off=feed.onAcknowledged(session.acknowledged);
  session.visible(true);session.begin();await session.confirm();
  const send=id=>socket.onmessage({data:JSON.stringify({type:'distress.acknowledged',alert_id:id,
    professional:{display_name:'Untrusted'}})});
  return {session,send,checks,off,posts:()=>posts,state:()=>states.at(-1),end(){off();stop();session.dispose();}};
}

test('only an authenticated status for the waiting alert can show the responder',async()=>{
  const s=await open(n=>n===1?reply('ACKNOWLEDGED',9):reply('ACKNOWLEDGED'));
  for(const id of ['7',null,-1,0,8,1.5])s.send(id);
  assert.equal(s.checks.length,0);
  s.send(7);await tick();
  assert.equal(s.state().phase,'waiting');
  s.send(7);await tick();
  assert.equal(s.state().phase,'acknowledged');
  assert.equal(s.state().name,'Example');
  s.send(7);
  assert.deepEqual(s.checks.map(c=>c.path),Array(2).fill('/api/patients/distress/7/'));
  assert.equal(s.posts(),1);s.end();
});
test('signals during a poll coalesce into one follow-up and never submit another alert',async()=>{
  const first=Promise.withResolvers();
  const s=await open(n=>n===1?first.promise:reply('ACKNOWLEDGED'));
  const pending=s.session.follow();
  s.send(7);s.send(7);s.send(7);
  assert.equal(s.checks.length,1);
  first.resolve(reply());await pending;await tick();
  assert.equal(s.checks.length,2);assert.equal(s.state().phase,'acknowledged');
  assert.equal(s.posts(),1);s.end();
});
test('a verified response stops the countdown for a second request',async()=>{
  const s=await open(()=>reply('ACKNOWLEDGED'));
  s.session.again();s.send(7);await tick();await s.session.confirm();
  assert.equal(s.state().phase,'acknowledged');assert.equal(s.posts(),1);s.end();
});
test('leaving cancels a pending check and queued signal without exposing a late reply',async()=>{
  const first=Promise.withResolvers();
  const s=await open(()=>first.promise);
  s.send(7);s.send(7);s.session.visible(false);
  assert.equal(s.checks[0].signal.aborted,true);
  first.resolve(reply('ACKNOWLEDGED'));await tick();s.send(7);
  s.session.visible(true);s.off();s.send(7);await tick();
  assert.equal(s.state().phase,'waiting');assert.equal(s.checks.length,1);s.end();
});
test('a lost status response keeps the periodic check available',async()=>{
  const s=await open(n=>{if(n===1)throw Error('offline');return reply('ACKNOWLEDGED');});
  s.send(7);await tick();
  assert.equal(s.state().phase,'waiting');
  await s.session.follow();assert.equal(s.state().phase,'acknowledged');s.end();
});
