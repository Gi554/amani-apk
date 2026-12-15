import test from 'node:test';
import assert from 'node:assert/strict';
import {AppBoundary} from '../src/components/AppBoundary.ts';

test('the recovery view receives no exception, stack trace or patient content',()=>{
  let resets=0;
  const boundary=new AppBoundary({
    children:'private screen',onFailure:()=>resets++,
    fallback:(...args)=>{assert.deepEqual(args,[boundary.retry]);return 'recovery';}
  });
  assert.equal(boundary.render(),'private screen');
  boundary.state=AppBoundary.getDerivedStateFromError(Error('sensitive detail'));
  assert.deepEqual(boundary.state,{failed:true});
  assert.equal(boundary.render(),'recovery');
  boundary.componentDidCatch(Error('sensitive detail'),{componentStack:'sensitive trace'});
  assert.equal(resets,1);
  assert.equal(boundary.render(),'recovery');
});

test('recovery waits for explicit retry, including after repeated render failures',()=>{
  let retry;
  const boundary=new AppBoundary({
    children:'boot',onFailure:()=>{},fallback:action=>{retry=action;return 'fallback';}
  });
  boundary.setState=patch=>{boundary.state={...boundary.state,...patch};};
  for(let i=0;i<2;i++){
    boundary.state=AppBoundary.getDerivedStateFromError();
    assert.equal(boundary.render(),'fallback');
    assert.equal(boundary.render(),'fallback');
    retry();
    assert.equal(boundary.render(),'boot');
  }
});
