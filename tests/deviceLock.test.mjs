import test from 'node:test';
import assert from 'node:assert/strict';
import {protectWindow,confirmForeground} from '../src/services/deviceLock.ts';

test('locking protects Android windows without replacing the screenshot preference',()=>{
  for(const blockScreenshots of [true,false]){
    const prefs={lock:true,blockScreenshots};
    assert.equal(protectWindow(prefs),true);
    prefs.lock=false;
    assert.equal(protectWindow(prefs),blockScreenshots);
  }
});
test('authentication needs foreground and explicit success',async()=>{
  assert.equal(await confirmForeground(assert.fail,()=>false,assert.fail),false);
  for(const allowed of [true,false]){
    assert.equal(await confirmForeground(async()=>allowed,()=>true,assert.fail),allowed);
  }
});
test('a device PIN can complete just before Android resumes',async()=>{
  let active=true,removed=false;
  const ready=Promise.withResolvers();
  const result=confirmForeground(async()=>{active=false;return true;},()=>active,
    resume=>{ready.resolve(resume);return ()=>{removed=true;};});
  const resume=await ready.promise;
  active=true;
  resume();
  assert.equal(await result,true);
  assert.equal(removed,true);
});
test('a background success expires and cannot unlock on a later return',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  let active=true,removed=false;
  const ready=Promise.withResolvers();
  const result=confirmForeground(async()=>{active=false;return true;},()=>active,
    resume=>{ready.resolve(resume);return ()=>{removed=true;};});
  const resume=await ready.promise;
  t.mock.timers.tick(751);
  active=true;
  resume();
  assert.equal(await result,false);
  assert.equal(removed,true);
});
test('leaving again during resume keeps the app locked',async()=>{
  let active=true;
  const result=confirmForeground(async()=>{active=false;return true;},()=>active,
    resume=>{active=true;resume();active=false;return ()=>{};});
  assert.equal(await result,false);
});
