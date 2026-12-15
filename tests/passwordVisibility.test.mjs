import test from 'node:test';
import assert from 'node:assert/strict';
import {hideOnInterruption} from '../src/services/passwordVisibility.ts';

test('a revealed password is hidden on blur or an app transition and listeners are released',()=>{
  const events=new Map();
  const app={currentState:'active',addEventListener:(name,fn)=>{
    events.set(name,fn);return {remove:()=>events.delete(name)};
  }};
  let hidden=0;
  const stop=hideOnInterruption(app,()=>hidden++);
  assert.equal(hidden,0);
  events.get('blur')();
  events.get('change')('background');
  assert.equal(hidden,2);
  stop();
  assert.equal(events.size,0);
  app.currentState='background';
  hideOnInterruption(app,()=>hidden++)();
  assert.equal(hidden,3);
});
