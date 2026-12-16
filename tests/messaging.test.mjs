import test from 'node:test';
import assert from 'node:assert/strict';
import { createMessaging } from '../src/services/messaging.ts';
const id='00000000-0000-0000-0000-000000000001';
const mid='00000000-0000-0000-0000-000000000002';
const msg={id:mid,conversation:id,type:'TEXT',content:'Hi',created_at:'2026-01-01',sender_id:1};
test('lists participant display names without copying private fields',async()=>{
  const service=createMessaging(async()=>({status:200,data:[{id,participants:[{id:1,email:'private',profile:{display_name:'Demo'}}]}]}));
  assert.deepEqual((await service.conversations())[0].participants,[{id:'1',name:'Demo'}]);
});
test('renders history oldest first and rejects a different conversation',async()=>{
  const service=createMessaging(async()=>({status:200,data:[msg,{...msg,id,content:'first'}]}));
  assert.equal((await service.history(id))[0].content,'first');
  await assert.rejects(service.history(mid),/invalid-message/);
});
test('text send excludes client sender and checks quota errors',async()=>{
  const service=createMessaging(null,async(path,payload)=>{
    assert.equal(path,'/api/messaging/messages/');
    assert.deepEqual(payload,{conversation:id,type:'TEXT',content:'Hi'});
    return {status:403,data:{code:'CHAT_LIMIT_REACHED'}};
  });
  await assert.rejects(service.send(id,' Hi '),/chat-limit-reached/);
  await assert.rejects(service.send(id,'  '),/empty-message/);
});
test('a mismatched message receipt cannot clear a text draft',async()=>{
  for(const patch of [{type:'FILE'},{content:'Other'},{sender_id:2},{sender_id:null}]){
    const service=createMessaging(null,async()=>({status:201,data:{...msg,...patch}}));
    await assert.rejects(service.send(id,'Hi','1'),/unconfirmed-text/);
  }
});
test('double tap sends once',async()=>{
  let count=0;
  const service=createMessaging(null,async()=>{count++;return {status:201,data:msg}});
  const first=service.send(id,'Hi');
  await assert.rejects(service.send(id,'Hi'),/send-in-progress/);
  assert.equal((await first).id,mid);assert.equal(count,1);
});
test('uses the specialist account for private quota only and hides email fallbacks',async()=>{
  const participants=[{id:8,role:'PROFESSIONAL',profile:{display_name:'demo@example.org'}}];
  const api=createMessaging(async path=>{
    if(path.endsWith('/conversations/'))return {status:200,data:[{id,type:'PRIVATE',participants},{id:mid,type:'GROUP',participants}]};
    assert.equal(path,'/api/messaging/chat-quota/?professional_user_id=8');
    return {status:200,data:{limit:4,remaining:0,unlocked:false}};
  });
  const [direct,group]=await api.conversations();
  assert.equal(group.professional,null);
  assert.equal(direct.participants[0].name,'');
  assert.equal((await api.quota(direct.professional)).remaining,0);
  await assert.rejects(api.quota('../'),/invalid-professional/);
});
test('does not treat a broken quota as unlimited access',async()=>{
  const api=createMessaging(async()=>({status:200,data:{limit:3,remaining:4,unlocked:false}}));
  await assert.rejects(api.quota('4'),/quota-unavailable/);
});

test('reports only the reason, requires a receipt and ignores rapid repeated taps',async()=>{
  let calls=0;
  const api=createMessaging(null,async(path,body)=>{
    calls++;
    assert.equal(path,'/api/messaging/messages/'+mid+'/report/');
    assert.deepEqual(body,{reason:'Autre chose'});
    return {status:201,data:{report_id:1}};
  });
  const first=api.report(mid,'Autre chose');
  assert.equal(await api.report(mid,'Autre chose'),false);
  assert.equal(await first,true);
  assert.equal(await api.report(mid,' '),false);
  assert.equal(calls,1);
  await assert.rejects(api.report('../','Demo'),/invalid-chat-id/);
  for(const reply of [{status:201,data:{}},{status:403,data:{report_id:1}}]){
    assert.equal(await createMessaging(null,async()=>reply).report(mid,'Demo'),false);
  }
});

test('loads inbox pages locally and preserves order when conversations overlap',async()=>{
  const paths=[];
  const api=createMessaging(async path=>{
    paths.push(path);
    return {status:200,data:paths.length===1
      ?{results:[{id,unread_count:3}],next:'https://example.org/untrusted'}
      :{results:[{id,unread_count:1},{id:mid}],next:null}};
  });
  const list=await api.conversations();
  assert.deepEqual(paths,['/api/messaging/conversations/','/api/messaging/conversations/?page=2']);
  assert.deepEqual(list.map(t=>t.id),[id,mid]);
  assert.equal(list[0].unread,3);
});

test('does not publish an incomplete list on a page error or a pagination loop',async()=>{
  for(const status of [200,503]){
    let count=0;
    const api=createMessaging(async()=>({status:++count===1?200:status,data:{results:[{id}],next:'more'}}));
    await assert.rejects(api.conversations(),status===200?/invalid-inbox-pages/:/chat-unavailable/);
    assert.equal(count,2);
  }
});

test('leaving the inbox stops further page requests',async()=>{
  const c=new AbortController();
  let count=0;
  const api=createMessaging(async(path,signal)=>{
    assert.equal(signal,c.signal);
    count++;
    c.abort();
    return {status:200,data:{results:[{id}],next:'more'}};
  });
  await assert.rejects(api.conversations(c.signal),/inbox-cancelled/);
  assert.equal(count,1);
});
