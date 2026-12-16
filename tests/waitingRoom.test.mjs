import test from 'node:test';
import assert from 'node:assert/strict';
import {createCalls} from '../src/services/calls.ts';
import {createCallCancel} from '../src/services/callCancel.ts';
import {callRecovery} from '../src/services/callRecovery.ts';

const id='00000000-0000-0000-0000-000000000001',next='00000000-0000-0000-0000-000000000002';
const row=(over={})=>({id,call_type:'video',status:'pending',caller:1,receiver:4,consultation:7,...over});

/** Same rules as the server: one open call per pair, and only the socket leaves the visit open. */
function server(first){
  const log=[];
  let open=first;
  const get=async path=>{
    log.push(path);
    if(path.endsWith('/outgoing/'))return {status:200,data:{results:open?.status==='pending'?[open]:[]}};
    return {status:200,data:open};
  };
  const post=async path=>{
    log.push(path);
    if(open)return {status:400,data:{error:'busy'}};
    open=row({id:next});
    return {status:201,data:open};
  };
  return {log,get,post,cancel:async value=>{log.push('cancel '+value);open=undefined;}};
}

test('coming back to the room replaces the call left unanswered',async()=>{
  const s=server(row());
  const call=await createCalls(s.get,s.post,s.cancel).start(4,'video',7);
  assert.equal(call.id,next);
  assert.equal(s.log.filter(item=>item.startsWith('cancel')).length,1);
  assert.equal(s.log.some(item=>item.includes('end_call')),false);
});

test('never cancels an accepted call, another visit or another person',async()=>{
  for(const other of [row({status:'active'}),row({consultation:8}),row({receiver:5})]){
    const s=server(other);
    await assert.rejects(createCalls(s.get,s.post,s.cancel).start(4,'video',7),/call-not-started/);
    assert.equal(s.log.some(item=>item.startsWith('cancel')),false);
    assert.equal(s.log.filter(item=>item.includes('initiate')).length,1);
  }
});

test('a lost reply is never dialled again',async()=>{
  let posts=0;
  const calls=createCalls(assert.fail,async()=>{posts++;throw Error('offline');},assert.fail);
  await assert.rejects(calls.start(4,'video',7),/offline/);
  assert.equal(posts,1);
});

test('leaving stops the ringing unless the specialist just answered',async()=>{
  for(const [status,count] of [['pending',1],['active',0]]){
    const s=server(row({status}));
    await createCalls(s.get,s.post,s.cancel).withdraw(id);
    assert.equal(s.log.filter(item=>item.startsWith('cancel')).length,count);
  }
});

function socket(){
  const ws={sent:[],closed:0,send(text){this.sent.push(JSON.parse(text));},close(){this.closed++;}};
  const urls=[];
  const cancel=createCallCancel(async()=>({status:200,data:{ticket:'a b'}}),'https://example.test',url=>{urls.push(url);return ws;});
  return {ws,urls,cancel};
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));

test('cancellation waits for the server confirmation',async()=>{
  const {ws,urls,cancel}=socket();
  let done=false;
  const result=cancel(id).then(()=>{done=true;});
  await flush();
  assert.equal(urls[0],'wss://example.test/ws/call/'+id+'/?ticket=a%20b');
  ws.onopen();
  assert.deepEqual(ws.sent,[{type:'call.ended',duration:0}]);
  ws.onmessage({data:'not json'});
  await flush();
  assert.equal(done,false);
  ws.onmessage({data:'{"type":"call.ended"}'});
  await result;
  assert.equal(ws.closed,1);
});

test('a refused or silent socket is reported as unconfirmed',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const refused=socket(),silent=socket();
  const first=assert.rejects(refused.cancel(id),/cancel-unconfirmed/);
  const second=assert.rejects(silent.cancel(id),/cancel-unconfirmed/);
  await flush();
  refused.ws.onclose({code:4403});
  silent.ws.onopen();
  t.mock.timers.tick(10000);
  await Promise.all([first,second]);
  await assert.rejects(refused.cancel('../'),/invalid-call-id/);
});

test('an early patient can wait until the room closes',t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  let failures=0;
  const recovery=callRecovery(()=>failures++,()=>3600000);
  recovery.waitFor('pending');
  t.mock.timers.tick(3599000);
  assert.equal(failures,0);
  recovery.waitFor('active');
  t.mock.timers.tick(30000);
  assert.equal(failures,1);
});
