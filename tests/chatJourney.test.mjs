import test from 'node:test';
import assert from 'node:assert/strict';
import { createApi } from '../src/api/http.ts';
import { createMessaging } from '../src/services/messaging.ts';
import { createPatientSession } from '../src/services/patientSession.ts';
import { createDraftVault } from '../src/services/chatDrafts.ts';
import { syncConversation } from '../src/services/conversationSync.ts';

const conversation='00000000-0000-0000-0000-000000000001';
const message={id:'00000000-0000-0000-0000-000000000002',conversation,type:'TEXT',
  content:'Bonjour',created_at:'2026-01-02T10:00:00Z',sender_id:1};
const older={...message,id:'00000000-0000-0000-0000-000000000003',created_at:'2026-01-01T10:00:00Z'};
const root='https://demo.invalid/api/messaging/';
const history=root+'conversations/'+conversation+'/messages/';
const post=root+'messages/';

async function setup(t, respond) {
  const calls=[];
  const api=createApi('https://demo.invalid',async (url,init)=>{
    calls.push([init.method,url,init.headers.Authorization]);
    return respond(init);
  });
  let tokens,stored=null;
  const session=createPatientSession({
    read:async()=>tokens,write:async value=>{tokens=value;},clear:async()=>{tokens=null;}
  },api.post);
  const vault=createDraftVault({
    getItemAsync:async()=>stored,setItemAsync:async(_,value)=>{stored=value;},
    deleteItemAsync:async()=>{stored=null;}
  },'test',assert.fail);
  t.after(session.subscribe(()=>{void vault.reset();}));
  const chat=createMessaging(
    path=>session.read(token=>api.get(path,{token})),
    (path,body)=>session.write(token=>api.post(path,body,{token}))
  );
  await session.login({access:'a',refresh:'first'});
  const drafts=vault.current();
  drafts.select('1');
  drafts.write('1',conversation,message.content);
  await vault.flush();
  async function send(){
    const saved=await chat.send(conversation,message.content);
    drafts.sent('1',conversation,message.content);
    return saved;
  }
  return {session,vault,chat,calls,drafts,send};
}

test('lost acknowledgement: reconnect and repeated events reconcile by ID without replay',{timeout:5000},async t=>{
  const {send,drafts,chat,calls}=await setup(t,async init=>{
    if(init.method==='POST')throw Error('connection lost');
    return Response.json([message,older,{...message}]);
  });
  await assert.rejects(send(),/offline/);
  assert.equal(drafts.read('1',conversation),message.content);
  const snapshots=[];
  let emit;
  const loaded=Promise.withResolvers();
  const sync=syncConversation((id,listener)=>{emit=listener;return ()=>{};},conversation,async()=>{
    try {
      snapshots.push((await chat.history(conversation)).map(row=>row.id));
      if(snapshots.length===2)loaded.resolve();
    } catch(error){loaded.reject(error);}
  },()=>{});
  t.after(()=>sync.stop());
  emit('disconnected');
  emit('connected');
  emit('message.created');
  emit('message.created');
  await loaded.promise;
  assert.deepEqual(snapshots,[[older.id,message.id],[older.id,message.id]]);
  assert.deepEqual(calls,[['POST',post,'Bearer a'],['GET',history,'Bearer a'],['GET',history,'Bearer a']]);
});

test('account switch during send discards the old response and preserves the new draft',{timeout:5000},async t=>{
  const pending=Promise.withResolvers(),started=Promise.withResolvers();
  const {send,session,vault,calls,drafts}=await setup(t,()=>{
    started.resolve();
    return pending.promise;
  });
  const first=send();
  await started.promise;
  await assert.rejects(send(),/send-in-progress/);
  await session.logout();
  await session.login({access:'b',refresh:'second'});
  const next=vault.current();
  next.select('2');
  assert.equal(next.read('2',conversation),'');
  next.write('2',conversation,'Autre brouillon');
  pending.resolve(Response.json(message,{status:201}));
  await assert.rejects(first,/session-ended/);
  drafts.write('1',conversation,'Ancien compte');
  await vault.flush();
  await vault.restore();
  assert.equal(vault.current().read('2',conversation),'Autre brouillon');
  assert.equal(vault.current().read('1',conversation),'');
  assert.deepEqual(calls,[['POST',post,'Bearer a']]);
});

test('quota refusal keeps the draft without replaying the pending message',{timeout:5000},async t=>{
  const {send,drafts,calls}=await setup(t,()=>Response.json({code:'CHAT_LIMIT_REACHED'},{status:403}));
  await assert.rejects(send(),/chat-limit-reached/);
  assert.equal(drafts.read('1',conversation),message.content);
  assert.deepEqual(calls,[['POST',post,'Bearer a']]);
});
