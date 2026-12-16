import test from 'node:test';
import assert from 'node:assert/strict';
import {paymentResume} from '../src/services/paymentResume.ts';

test('no automatic check during uninterrupted use, one on return despite repeated background events',()=>{
  const resume=paymentResume();
  assert.equal(resume.ready('pending',false),false);
  resume.away();resume.away();
  assert.equal(resume.ready('pending',false),true);
  assert.equal(resume.ready('pending',false),false);
  assert.equal(resume.ready('unknown',false),false);
  resume.away();
  assert.equal(resume.ready('unknown',false),true);
});

test('wait for an in-flight result and consume the return if already paid',()=>{
  const resume=paymentResume();
  resume.away();
  assert.equal(resume.ready('checking',false),false);
  assert.equal(resume.ready('form',true),false);
  assert.equal(resume.ready('pending',true),false);
  assert.equal(resume.ready('paid',false),false);
  assert.equal(resume.ready('pending',false),false);
  resume.away();
  assert.equal(resume.ready('form',true),false);
  assert.equal(resume.ready('pending',false),true);
});

test('an unrelated return never schedules a later check for a new payment',()=>{
  for(const stage of ['form','unavailable','refused','changed','failed','paid']){
    const resume=paymentResume();
    resume.away();
    assert.equal(resume.ready(stage,false),false);
    assert.equal(resume.ready('pending',false),false);
  }
});
