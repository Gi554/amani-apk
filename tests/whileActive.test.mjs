import test from 'node:test';
import assert from 'node:assert/strict';
import {whileActive} from '../src/services/whileActive.ts';

function lifecycle(currentState){
  return {currentState,removed:0,addEventListener(type,listener){
    assert.equal(type,'change');
    this.emit=listener;
    return {remove:()=>this.removed++};
  }};
}
test('background cancels the request and interval, foreground checks immediately exactly once',t=>{
  t.mock.timers.enable({apis:['setInterval']});
  const app=lifecycle('active');
  const requests=[];
  const dispose=whileActive(app,()=>{
    const c=new AbortController();
    const check=()=>requests.push(c.signal);
    check();
    const timer=setInterval(check,10000);
    return ()=>{c.abort();clearInterval(timer);};
  });
  app.emit('active');
  t.mock.timers.tick(10000);
  assert.equal(requests.length,2);
  app.emit('background');
  assert.ok(requests[0].aborted);
  t.mock.timers.tick(60000);
  assert.equal(requests.length,2);
  app.emit('active');app.emit('active');
  assert.equal(requests.length,3);
  assert.equal(requests[2].aborted,false);
  dispose();dispose();
  assert.ok(requests[2].aborted);
  app.emit('active');
  t.mock.timers.tick(30000);
  assert.equal(requests.length,3);
  assert.equal(app.removed,1);
});
test('a hidden or uninitialized screen opens no subscription until active',()=>{
  for(const state of ['inactive','background',null,undefined]){
    const app=lifecycle(state);
    let active=0;
    const close=whileActive(app,()=>{active++;return ()=>active--;});
    assert.equal(active,0);
    app.emit('active');
    assert.equal(active,1);
    app.emit('inactive');app.emit('background');
    assert.equal(active,0);
    close();
    assert.equal(active,0);
  }
});
