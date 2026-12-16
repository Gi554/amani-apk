import test from 'node:test';
import assert from 'node:assert/strict';
import {createCallEvents} from '../src/services/liveChat.ts';
import {syncNotices} from '../src/services/noticeSync.ts';
const tick=()=>new Promise(resolve=>setImmediate(resolve));

test('one socket wakes notifications and calls independently without forwarding private fields',async()=>{
  const sockets=[],received=[];
  let calls=0;
  const listen=createCallEvents(async()=>({status:200,data:{ticket:'example'}}),'https://example.invalid',
    ()=>{const s={close(){}};sockets.push(s);return s;});
  const off=listen.onNotice((...args)=>received.push(args));
  const end=listen(()=>calls++);
  await tick();
  assert.equal(sockets.length,1);
  const socket=sockets[0];
  socket.onopen();
  const send=type=>socket.onmessage({data:JSON.stringify({type,title:'Example'})});
  send('notification.created');send('call.incoming');send('call.ended');send('unknown');
  assert.equal(calls,3);
  assert.deepEqual(received,[[],[]]);
  off();send('notification.created');
  assert.equal(received.length,2);
  end();
});

function setup(t){
  t.mock.timers.enable({apis:['setTimeout']});
  let event,busy=false,off=false;
  const reads=[],shown=[];
  const watch=syncNotices(fn=>{event=fn;return ()=>{off=true;};},signal=>{
    const job=Promise.withResolvers();reads.push({...job,signal});return job.promise;
  },v=>shown.push(v),()=>shown.push('error'),()=>busy);
  return {watch,event,reads,shown,off:()=>off,write:v=>{busy=v;v?watch.beforeWrite():watch.afterWrite();}};
}
test('a burst during a slow list request results in just one additional authenticated read',async t=>{
  const {watch,event,reads,shown}=setup(t);
  event();event();event();t.mock.timers.tick(1000);
  assert.equal(reads.length,1);
  reads[0].resolve('old');await tick();
  event();event();t.mock.timers.tick(200);
  assert.equal(reads.length,2);
  reads[1].resolve('new');await tick();
  assert.deepEqual(shown,['old','new']);watch.stop();
});
test('marking a notification read cancels stale results and waits for the mutation',async t=>{
  const {watch,event,reads,shown,write}=setup(t);
  write(true);event();t.mock.timers.tick(500);
  assert.equal(reads[0].signal.aborted,true);
  reads[0].resolve('unread');await tick();
  assert.equal(reads.length,1);
  write(false);t.mock.timers.tick(200);
  reads[1].resolve('read');await tick();
  assert.deepEqual(shown,['read']);watch.stop();
});
test('after a failure, reconnect refreshes and leaving drops late results and timers',async t=>{
  const {watch,event,reads,shown,off}=setup(t);
  reads[0].reject(Error());await tick();
  event();t.mock.timers.tick(200);event();watch.stop();
  reads[1].resolve('late');await tick();event();t.mock.timers.tick(1000);
  assert.equal(off(),true);assert.equal(reads.length,2);
  assert.deepEqual(shown,['error']);
});
