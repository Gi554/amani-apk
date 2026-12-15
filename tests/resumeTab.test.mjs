import test from 'node:test';
import assert from 'node:assert/strict';
import {createResumeTab} from '../src/services/resumeTab.ts';

function setup(){
  const values=new Map();
  const store={getItemAsync:async k=>values.get(k),setItemAsync:async(k,v)=>values.set(k,v),
    deleteItemAsync:async k=>values.delete(k)};
  return {values,store,tabs:createResumeTab(store,'test')};
}
test('only top-level tabs can be restored and private tabs require device lock',async()=>{
  const {tabs,values,store}=setup();
  const track=tabs.track();
  for(const tab of ['talk','journal','breathe']){
    await track(tab,true);
    const fresh=createResumeTab(store,'test');
    assert.equal(await fresh.restore(true),tab);
    assert.equal(await fresh.restore(false),tab==='breathe'?tab:'today');
    await track(tab,false);
    assert.equal(values.size,tab==='breathe'?1:0);
  }
  for(const route of ['payment','help','room','write','check','export','day','invalid']){
    await track(route,true);
    assert.equal(values.size,0);
  }
});
test('logout clears pending writes and old navigation callbacks cannot restore them',async()=>{
  const {tabs}=setup();
  const track=tabs.track();
  void track('talk',true);
  await tabs.reset();
  await track('journal',true);
  assert.equal(await tabs.restore(true),'today');
});
test('corrupt, inaccessible or cross-environment state opens home',async()=>{
  const {store,tabs}=setup();
  await tabs.track()('talk',true);
  assert.equal(await createResumeTab(store,'production').restore(true),'today');
  store.getItemAsync=async()=>'{bad';
  assert.equal(await tabs.restore(true),'today');
  store.getItemAsync=async()=>{throw Error('locked');};
  assert.equal(await tabs.restore(true),'today');
});
test('logout while restoring discards the late result',async()=>{
  const {store,tabs}=setup();
  const pending=Promise.withResolvers();
  store.getItemAsync=()=>pending.promise;
  const result=tabs.restore(true);
  await Promise.resolve();
  await tabs.reset();
  pending.resolve('talk');
  assert.equal(await result,'today');
});
