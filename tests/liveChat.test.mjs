import test from 'node:test';
import assert from 'node:assert/strict';
import { createLiveChat } from '../src/services/liveChat.ts';
const id='00000000-0000-0000-0000-000000000001';
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('uses only a one-time ticket and ignores unrelated events',async()=>{
  const events=[];const socket={close(){}};
  const listen=createLiveChat(async path=>{
    assert.equal(path,'/api/ws-ticket/');return {status:200,data:{ticket:'a+b'}};
  },'https://example.org',url=>{
    assert.equal(url,'wss://example.org/ws/chat/'+id+'/?ticket=a%2Bb');return socket;
  });
  const stop=listen(id,event=>events.push(event));
  await tick();socket.onopen();socket.onmessage({data:'invalid'});
  const send=conversation=>socket.onmessage({data:JSON.stringify({type:'message.created',message:{conversation}})});
  send('other');send(id);stop();send(id);
  assert.deepEqual(events,['connected','message.created']);
});
test('cancelling before ticket arrival opens no socket',async()=>{
  const pending=Promise.withResolvers();let opened=0;
  const stop=createLiveChat(()=>pending.promise,'https://example.org',()=>opened++)(id,()=>{});
  stop();pending.resolve({status:200,data:{ticket:'demo'}});await tick();assert.equal(opened,0);
});
test('stops on access refusal and disallows plaintext connections',async()=>{
  assert.throws(()=>createLiveChat(null,'http://example.org'),/origin/);
  const events=[];
  const stop=createLiveChat(async()=>({status:403}),'https://example.org')(id,e=>events.push(e));
  await tick();stop();assert.deepEqual(events,['unavailable']);
});
