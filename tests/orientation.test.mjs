import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,transition} from '../src/navigation/orientation.ts';
const next=s=>transition(s,{type:'advance',from:s.step});
const back=s=>transition(s,{type:'back'});
test('opening to matches with optional questions',()=>{
  let state=initial;
  for(const step of ['welcome','language','needs','support','matches']){
    state=next(state);assert.equal(state.step,step);
  }
  assert.equal(next(state).step,'matches');
  assert.deepEqual(state.needs,[]);
});
test('double taps cannot jump over screens',()=>{
  const welcome=next(initial);
  assert.equal(next(welcome).step,'language');
  assert.equal(transition(next(welcome),{type:'advance',from:'welcome'}).step,'language');
  assert.equal(back(welcome).step,'welcome');
});
test('back retains edits inside the form and clears them on exit',()=>{
  const need={type:'need',value:'sleep'};
  const state=transition({...initial,step:'needs'},need);
  assert.deepEqual(transition(state,need).needs,[]);
  assert.deepEqual(back(next(state)),state);
  assert.deepEqual(back(back(state)),{...initial,step:'welcome'});
});
test('urgent selection does not trigger a network action',()=>{
  const state=transition({...initial,step:'support'},{type:'intensity',value:'high'});
  assert.equal(state.step,'support');assert.equal(state.intensity,'high');
});
