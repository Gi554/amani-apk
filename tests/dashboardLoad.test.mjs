import test from 'node:test';
import assert from 'node:assert/strict';
import {needsOverview,pageLoad,loadPages} from '../src/services/dashboardLoad.ts';
test('restoring talk or breathe skips the overview and personal pages',()=>{
  for(const tab of ['talk','breathe','check','saved','tests']){
    assert.equal(needsOverview(tab),false);
    assert.equal(pageLoad(tab,false),'release');
  }
  for(const tab of ['today','journal']){
    assert.equal(needsOverview(tab),true);
    assert.equal(pageLoad(tab,false),'release');
  }
});
test('only opening a missing list fetches notes, editing reuses the list and exiting releases it',()=>{
  assert.equal(pageLoad('pages',false),'fetch');
  assert.equal(pageLoad('pages',true),'keep');
  for(const cached of [true,false])assert.equal(pageLoad('write',cached),'keep');
  assert.equal(pageLoad('journal',true),'release');
});
test('leaving the page list aborts the request and ignores late responses and errors',async()=>{
  for(const success of [true,false]){
    let signal,updates=0;
    const pending=Promise.withResolvers();
    const stop=loadPages(s=>{signal=s;return pending.promise;},()=>updates++,()=>updates++);
    stop();
    assert.equal(signal.aborted,true);
    if(success)pending.resolve([{}]);else pending.reject(Error('offline'));
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(updates,0);
  }
});
