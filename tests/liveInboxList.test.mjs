import test from 'node:test';
import assert from 'node:assert/strict';
import {createCallEvents} from '../src/services/liveChat.ts';
import {syncNotices} from '../src/services/noticeSync.ts';
import {createMessaging} from '../src/services/messaging.ts';
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const id='00000000-0000-0000-0000-000000000001';

async function setup(t,read){
  t.mock.timers.enable({apis:['setTimeout']});
  const sockets=[],items=[],signals=[];
  const feed=createCallEvents(async()=>({status:200,data:{ticket:'test'}}),'https://test.invalid',
    ()=>{const socket={close(){}};sockets.push(socket);return socket;});
  const stop=feed(()=>{});
  await tick();sockets[0].onopen();
  const api=createMessaging(async(path,signal)=>{
    assert.equal(path,'/api/messaging/conversations/');
    signals.push(signal);
    const unread=await read(signals.length);
    return {status:200,data:[{id,type:'PRIVATE',participants:[],name:'Demo',unread_count:unread}]};
  },assert.fail);
  const watch=syncNotices(feed.onInbox,api.conversations,rows=>items.push(rows[0]),assert.fail,()=>false);
  const send=(type,conversation_id=id)=>sockets.at(-1).onmessage({data:JSON.stringify({
    type,conversation_id,message:{name:'Untrusted',unread_count:100}
  })});
  await tick();
  return {stop,send,sockets,signals,items,watch};
}
test('receive and read events coalesce and only authenticated counts are displayed',async t=>{
  const s=await setup(t,n=>[0,2,0][n-1]);
  s.send('notification.created');s.send('message.received','invalid');s.send('message.read',null);
  t.mock.timers.tick(500);await tick();
  assert.equal(s.signals.length,1);
  s.send('message.received');s.send('message.received');t.mock.timers.tick(200);await tick();
  s.send('message.read');t.mock.timers.tick(200);await tick();
  assert.deepEqual(s.items.map(item=>item.unread),[0,2,0]);
  assert.ok(s.items.every(item=>item.name==='Demo'));
  s.watch.stop();s.stop();
});
test('reconnection catches missed messages through the existing socket',async t=>{
  const s=await setup(t,n=>n);
  s.sockets[0].onclose({code:1006});
  t.mock.timers.tick(1000);await tick();
  assert.equal(s.sockets.length,2);
  s.sockets[1].onopen();t.mock.timers.tick(200);await tick();
  assert.deepEqual(s.items.map(item=>item.unread),[1,2]);
  s.watch.stop();s.stop();
});
test('covering the list cancels requests and ignores late events',async t=>{
  const job=Promise.withResolvers();
  const s=await setup(t,()=>job.promise);
  s.watch.stop();s.send('message.received');job.resolve(3);await tick();t.mock.timers.tick(500);
  assert.equal(s.signals.length,1);assert.equal(s.signals[0].aborted,true);
  assert.deepEqual(s.items,[]);s.stop();
});
