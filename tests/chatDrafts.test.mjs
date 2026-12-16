import test from 'node:test';
import assert from 'node:assert/strict';
import {createChatDrafts} from '../src/services/chatDrafts.ts';

test('switching conversations preserves each draft until it is cleared or a group is left',()=>{
  const drafts=createChatDrafts();
  drafts.select('1');
  drafts.write('1','private','  Bonjour');
  drafts.write('1','group','À demain');
  drafts.forget('group');
  assert.equal(drafts.read('1','group'),'');
  assert.equal(drafts.read('1','private'),'  Bonjour');
  drafts.write('1','private','');
  assert.equal(drafts.read('1','private'),'');
});

test('another account, an old callback and a new inbox cannot recover a draft',()=>{
  const drafts=createChatDrafts();
  drafts.select('1');
  drafts.write('1','shared','Bonjour');
  assert.equal(drafts.read('2','shared'),'');
  const fresh=createChatDrafts();
  fresh.select('1');
  assert.equal(fresh.read('1','shared'),'');
  drafts.select('2');
  drafts.write('1','shared','Retard');
  assert.equal(drafts.read('2','shared'),'');
  drafts.select('1');
  assert.equal(drafts.read('1','shared'),'');
});

import {createDraftVault} from '../src/services/chatDrafts.ts';
test('a lost response requires explicit consent after restart and never retries on restore',async()=>{
  const {open}=device();
  let vault=await open();
  const prepare=confirm=>vault.current().prepare('a','id','Bonjour',confirm,vault.flush,()=>true);
  vault.current().select('a');
  vault.current().write('a','id',' Bonjour ');
  assert.equal(await prepare(assert.fail),true);
  vault=await open();
  vault.current().write('a','id','Bonjour');
  assert.equal(await prepare(async()=>false),false);
  assert.equal(vault.current().read('a','id'),'Bonjour');
  assert.equal(await prepare(async()=>true),true);
  vault.current().sent('a','id','Bonjour');
  await vault.flush();
  assert.equal((await open()).current().read('a','id'),'');
});

test('edits, logout and backgrounding during preparation stop the send',async()=>{
  for(const action of ['edit','logout','hide']){
    const vault=await device().open(),d=vault.current();
    let visible=true;
    d.select('a');d.write('a','id','Hello');
    const prepare=confirm=>d.prepare('a','id','Hello',confirm,vault.flush,()=>visible);
    assert.equal(await prepare(assert.fail),true);
    assert.equal(await prepare(async()=>{
      if(action==='logout')await vault.reset();
      if(action==='hide')visible=false;
      if(action==='edit')d.write('a','id','Suite');
      return true;
    }),false);
    if(action==='edit')assert.equal(await d.prepare('a','id','Suite',assert.fail,vault.flush,()=>true),true);
  }
});

test('quota refusal keeps text and allows a later send without duplicate warning',async()=>{
  const vault=await device().open(),d=vault.current();
  d.select('a');d.write('a','id','Hello');
  const prepare=()=>d.prepare('a','id','Hello',assert.fail,vault.flush,()=>true);
  assert.equal(await prepare(),true);
  d.refused('a','id','Hello');
  assert.equal(await prepare(),true);
});

function device(){
  const data=new Map();
  const store={
    getItemAsync:async k=>data.get(k)??null,
    setItemAsync:async(k,v)=>{data.set(k,v);},
    deleteItemAsync:async k=>{data.delete(k);}
  };
  const open=async()=>{
    const vault=createDraftVault(store,'test',assert.fail);
    await vault.restore();
    return vault;
  };
  return {data,store,open};
}
test('restores only text for the same account and conversation after restart',async()=>{
  const {open,data}=device();
  const one=await open();
  one.current().select('a');
  one.current().write('a','one','  ɖ ɛ ɔ');
  one.current().write('a','two','Autre');
  await one.flush();
  const next=await open();
  assert.equal(next.current().read('a','one'),'  ɖ ɛ ɔ');
  assert.equal(next.current().read('a','two'),'Autre');
  assert.equal(next.current().read('b','one'),'');
  next.current().select('b');
  await next.flush();
  assert.equal(data.size,0);
});

test('confirmed sends, erasing and leaving groups clear only the intended drafts',async()=>{
  const {open}=device();
  const vault=await open(),drafts=vault.current();
  drafts.select('a');
  for(const id of ['sent','edited','erased','group'])drafts.write('a',id,' bonjour ');
  await vault.flush();
  drafts.sent('a','sent','bonjour');
  drafts.write('a','edited','suite');
  drafts.sent('a','edited','bonjour');
  drafts.write('a','erased',' ');
  drafts.forget('group');
  await vault.flush();
  const restored=(await open()).current();
  for(const id of ['sent','erased','group'])assert.equal(restored.read('a',id),'');
  assert.equal(restored.read('a','edited'),'suite');
});

test('reading and remounting do not renew the 24 hour retention period',async t=>{
  t.mock.timers.enable({apis:['Date'],now:1000});
  const {open,data}=device();
  const one=await open();
  one.current().select('a');
  one.current().write('a','id','texte');
  await one.flush();
  t.mock.timers.tick(86399999);
  const next=await open();
  assert.equal(next.current().read('a','id'),'texte');
  next.current().write('a','id','texte');
  await next.flush();
  t.mock.timers.tick(1);
  const final=await open();
  await final.flush();
  assert.equal(final.current().read('a','id'),'');
  assert.equal(data.size,0);
});

test('logout clears an in-flight write and retires callbacks even for a subsequent login',async()=>{
  const {store,open,data}=device();
  const gate=Promise.withResolvers(),started=Promise.withResolvers();
  const save=store.setItemAsync;
  store.setItemAsync=async(k,v)=>{started.resolve();await gate.promise;await save(k,v);};
  const vault=await open(),old=vault.current();
  old.select('a');
  old.write('a','id','texte');
  await started.promise;
  const done=vault.reset();
  gate.resolve();
  await done;
  assert.equal(old.read('a','id'),'');
  old.select('a');old.write('a','id','tardif');
  await vault.flush();
  assert.equal(data.size,0);
});

test('storage failures keep the latest text in memory and discard stale persisted copies',async()=>{
  const {store,data}=device();
  let warnings=0;
  const vault=createDraftVault(store,'test',()=>warnings++);
  await vault.restore();
  const drafts=vault.current();
  drafts.select('a');drafts.write('a','id','début');
  await vault.flush();
  store.setItemAsync=async()=>{throw Error('full');};
  drafts.write('a','id','suite');
  await vault.flush();
  assert.equal(warnings,1);
  assert.equal(data.size,0);
  assert.equal(drafts.read('a','id'),'suite');
});
