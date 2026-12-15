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

test('after a long outage a fresh connection reloads history without replaying a send',async t=>{
  const {syncConversation}=await import('../src/services/conversationSync.ts');
  t.mock.timers.enable({apis:['setTimeout','setInterval']});
  const socket={close(){}};
  let tickets=0,reads=0;
  const listen=createLiveChat(async path=>{
    assert.equal(path,'/api/ws-ticket/');
    if(++tickets<=7)throw Error('offline');
    return {status:200,data:{ticket:'fresh'}};
  },'https://example.org',()=>socket);
  const states=[];
  const chat=syncConversation(listen,id,async()=>{reads++;},v=>states.push(v));
  await tick();
  for(const ms of [1000,2000,4000,8000,16000,30000,30000]){
    t.mock.timers.tick(ms);await tick();
  }
  assert.equal(tickets,8);
  const before=reads;
  socket.onopen();await tick();
  assert.equal(reads,before+1);
  assert.equal(states.at(-1),false);
  socket.onclose({code:1006});
  chat.stop();
  t.mock.timers.tick(90000);await tick();
  assert.equal(tickets,8);
  assert.equal(reads,before+1);
});

test('a stalled handshake expires and late events from the old socket are ignored',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const sockets=[],events=[];
  const stop=createLiveChat(async()=>({status:200,data:{ticket:'demo'}}),'https://example.org',()=>{
    const socket={close(){this.closed=true;}};
    sockets.push(socket);return socket;
  })(id,event=>events.push(event));
  await tick();
  t.mock.timers.tick(15000);
  assert.equal(sockets[0].closed,true);
  t.mock.timers.tick(1000);await tick();
  sockets[0].onopen();sockets[0].onclose({code:1006});
  sockets[1].onopen();
  t.mock.timers.tick(20000);await tick();
  assert.equal(sockets.length,2);
  assert.deepEqual(events,['disconnected','connected']);
  stop();
});

test('error without close retries once, explicit access refusal stops retries',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const sockets=[],events=[];
  const stop=createLiveChat(async()=>({status:200,data:{ticket:'demo'}}),'https://example.org',()=>{
    const socket={close(){}};sockets.push(socket);return socket;
  })(id,event=>events.push(event));
  await tick();
  sockets[0].onopen();sockets[0].onerror();
  t.mock.timers.tick(1000);t.mock.timers.tick(1000);await tick();
  sockets[1].onerror();sockets[1].onclose({code:4403});
  t.mock.timers.tick(90000);await tick();
  assert.deepEqual(events,['connected','disconnected','unavailable']);
  assert.equal(sockets.length,2);
  stop();
});
