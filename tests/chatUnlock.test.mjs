import test from 'node:test';
import assert from 'node:assert/strict';
import {createUnlockAttempt} from '../src/services/chatUnlock.ts';
import {createConnections} from '../src/services/connections.ts';
import {createMessaging} from '../src/services/messaging.ts';
import {previewMobileMoney} from '../src/services/mobileMoney.ts';

const input={network:'mtn',phone:'0100000000'};
const order='/api/messaging/chat-unlock/';
const check='/api/payments/TEST-1/refresh/';
const pending={status:202,data:{payment_reference:'TEST-1',payment_status:'PENDING'}};
function setup(){
  const posts=[],values=new Map(),rows=[];
  const profile={role:'VOLUNTEER',chat_mode:'FREEMIUM',user_id:22,first_name:'Demo'};
  const link={id:6,is_active:true,status:'ACCEPTED',professional_id:4,professional_detail:profile,created_at:'2026-01-01'};
  const quota={limit:5,remaining:0,unlocked:false};
  const server={init:()=>pending,refresh:()=>({status:200,data:{reference:'TEST-1',status:'SUCCESS',consultation:null}})};
  const get=async path=>{
    if(path==='/api/connections/')return {status:200,data:[link]};
    assert.equal(path,'/api/messaging/chat-quota/?professional_user_id=22');
    return {status:200,data:quota};
  };
  const money=previewMobileMoney('https://api-test.amanibj.com','com.gi554.amani.preview',async(path,body)=>{
    posts.push({path,body});
    return path===order?server.init():server.refresh();
  });
  const store={getItemAsync:async k=>values.get(k)??null,setItemAsync:async(k,v)=>values.set(k,v),
    deleteItemAsync:async k=>values.delete(k)};
  const links=createConnections(get,assert.fail);
  const api=createMessaging(get,assert.fail);
  const open=()=>createUnlockAttempt('11','22',6,api,links,money,async()=>{server.beforeHistory?.();return rows;},store);
  const run=(payment,signal=new AbortController().signal)=>open().run(signal,payment);
  return {profile,link,posts,quota,values,rows,run,server,store};
}

test('only a paid spiritual chat can submit the fixed offer, never a specialist or free chat',async()=>{
  for(const changes of [{role:'PROFESSIONAL'},{role:null},{chat_mode:'FREE'},{chat_mode:null},{user_id:99}]){
    const s=setup();
    assert.equal(await s.run(),'ready');
    Object.assign(s.profile,changes);
    assert.equal(await s.run(input),'changed');
    assert.deepEqual(s.posts,[]);
  }
});
test('recheck eligibility after the form and again after reading history',async()=>{
  const s=setup();
  assert.equal(await s.run(),'ready');
  s.link.status='EMERGENCY';
  assert.equal(await s.run(input),'help');
  s.link.status='ACCEPTED';
  s.link.id=42;
  assert.equal(await s.run(input),'changed');
  s.link.id=6;
  s.quota.unlocked=true;
  assert.equal(await s.run(input),'open');
  s.quota.unlocked=false;s.quota.remaining=2;
  assert.equal(await s.run(input),'open');
  assert.deepEqual(s.posts,[]);
});
test('pay once, then check only the stored reference and require the matching quota to reopen',async()=>{
  const s=setup();
  assert.equal(await s.run(input),'pending');
  assert.deepEqual([...s.values.values()],['ref:TEST-1']);
  assert.equal(await s.run(input),'unknown');
  s.quota.unlocked=true;
  assert.equal(await s.run(),'open');
  assert.equal(s.values.size,0);
  assert.deepEqual(s.posts,[{path:order,body:{professional_user_id:22,payment_network:'mtn',payment_phone:input.phone}},
    {path:check,body:{}}]);
});
test('a lost response or malformed reference cannot replay payment after reopening',async()=>{
  for(const action of [()=>{throw Error('offline');},()=>({status:202,data:{payment_reference:'../wrong'}})]){
    const s=setup();s.server.init=action;
    assert.equal(await s.run(input),'unknown');
    assert.equal(await s.run(input),'unknown');
    assert.equal(s.posts.length,1);
    assert.deepEqual([...s.values.values()],['sending']);
  }
});
test('wrong reference or a consultation transaction cannot unlock a spiritual conversation',async()=>{
  for(const patch of [{reference:'OTHER'},{consultation:4}]){
    const s=setup();await s.run(input);
    s.server.refresh=()=>({status:200,data:{reference:'TEST-1',consultation:null,status:'FAILED',...patch}});
    assert.equal(await s.run(),'unknown');
    assert.equal(s.values.size,1);
  }
});
test('no new charge on double tap, invalid phone, aborted flow or an existing unresolved chat payment',async()=>{
  const s=setup();
  assert.equal(await s.run({...input,phone:'00'}),'invalid');
  assert.equal(await s.run(input,AbortSignal.abort()),'unknown');
  s.rows.push({purpose:'CHAT_UNLOCK',status:'PENDING'});
  assert.equal(await s.run(input),'unknown');
  assert.equal(s.posts.length,0);
  s.rows.length=0;
  const first=s.run(input);
  assert.equal(await s.run(input),'unknown');
  assert.equal(await first,'pending');
  assert.equal(s.posts.length,1);
});
test('status unknown if the local record cannot be reserved, no charge',async()=>{
  const s=setup();
  s.store.setItemAsync=async()=>{throw Error('storage');};
  assert.equal(await s.run(input),'unknown');
  assert.equal(s.posts.length,0);
});
test('confirmed refusal clears the record without issuing another order',async()=>{
  const s=setup();
  await s.run(input);
  s.server.refresh=()=>({status:200,data:{reference:'TEST-1',status:'FAILED',consultation:null}});
  assert.equal(await s.run(),'failed');
  assert.equal(s.values.size,0);
  assert.equal(await s.run(),'ready');
  assert.equal(s.posts.length,2);
});
test('emergency while checking history stops the order',async()=>{
  const s=setup();
  s.server.beforeHistory=()=>{s.link.status='EMERGENCY';};
  assert.equal(await s.run(input),'help');
  assert.equal(s.posts.length,0);
});
test('free messages do not discard a pending payment',async()=>{
  const s=setup();
  assert.equal(await s.run(input),'pending');
  s.quota.remaining=1;
  assert.equal(await s.run(),'open');
  assert.deepEqual([...s.values.values()],['ref:TEST-1']);
  s.quota.remaining=0;
  assert.equal(await s.run(input),'unknown');
  assert.deepEqual(s.posts.map(p=>p.path),[order,check]);
});
test('immediate success requires a new quota check',async()=>{
  const s=setup();
  s.server.init=()=>({status:200,data:{unlocked:true}});
  assert.equal(await s.run(input),'unknown');
  s.quota.unlocked=true;
  assert.equal(await s.run(),'open');
  assert.equal(s.posts.length,1);
});
