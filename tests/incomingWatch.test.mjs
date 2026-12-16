import test from 'node:test';
import assert from 'node:assert/strict';
import {watchIncoming} from '../src/services/incomingWatch.ts';
import {createCalls} from '../src/services/calls.ts';
import {createCallEvents} from '../src/services/liveChat.ts';
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const ring={caller:1,receiver:2,status:'pending'};

test('notification socket uses a ticket and only wakes reads for call events and reconnects',async()=>{
  const ws={close(){}};
  let url,wakes=0;
  const subscribe=createCallEvents(async()=>({status:200,data:{ticket:'a+b'}}),
    'https://example.org',value=>{url=value;return ws;});
  const stop=subscribe(()=>wakes++);
  await tick();
  try{
    assert.equal(url,'wss://example.org/ws/notifications/?ticket=a%2Bb');
    ws.onopen();
    for(const type of ['message.received','notification.created','call.incoming','call.ended']){
      ws.onmessage({data:JSON.stringify({type,call:ring})});
    }
    assert.equal(wakes,3);
  }finally{stop();}
  ws.onmessage({data:'{"type":"call.incoming"}'});
  assert.equal(wakes,3);
});
test('a burst during a read discards a stale call and checks the server once more',async()=>{
  let wake,reads=0;
  const seen=[],first=Promise.withResolvers();
  const stop=watchIncoming(async()=>++reads===1?first.promise:[{...ring,status:'completed'}],
    fn=>{wake=fn;return ()=>{};},item=>seen.push(item));
  try{
    wake();wake();first.resolve([ring]);await tick();
    assert.equal(reads,2);
    assert.deepEqual(seen,[]);
  }finally{stop();}
});
test('polling works without a socket and stops on background',async t=>{
  t.mock.timers.enable({apis:['setInterval']});
  let reads=0,signal;
  const seen=[];
  const stop=watchIncoming(async s=>{signal=s;return ++reads===1?[]:[ring];},()=>()=>{},item=>seen.push(item));
  await tick();t.mock.timers.tick(10000);await tick();
  assert.deepEqual(seen,[ring]);
  stop();assert.ok(signal.aborted);
  t.mock.timers.tick(30000);await tick();
  assert.equal(reads,2);
});
test('no late presentation after leaving the foreground',async()=>{
  const pending=Promise.withResolvers(),seen=[];
  const stop=watchIncoming(()=>pending.promise,()=>()=>{},item=>seen.push(item));
  stop();pending.resolve([ring]);await tick();
  assert.deepEqual(seen,[]);
});

test('a declined call does not ring again while the server records it, unless that fails',async()=>{
  const id='11111111-1111-4111-8111-111111111111';
  const row={id,status:'pending',call_type:'audio',caller:1,receiver:2};
  for(const status of [200,503]){
    const reply=Promise.withResolvers(),seen=[];
    const calls=createCalls(async()=>({status:200,data:[row]}),()=>reply.promise);
    const declining=calls.action(id,'reject');
    const watch=()=>watchIncoming(calls.incoming,()=>()=>{},item=>seen.push(item.id));
    let stop=watch();
    await tick();stop();
    assert.deepEqual(seen,[]);
    reply.resolve({status,data:{...row,status:'rejected'}});
    if(status===200)await declining;
    else await assert.rejects(declining,/call-action-failed/);
    stop=watch();
    await tick();stop();
    assert.deepEqual(seen,status===200?[]:[id]);
  }
});
