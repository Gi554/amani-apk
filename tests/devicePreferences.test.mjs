import test from 'node:test';
import assert from 'node:assert/strict';
import {readPreferences,redact} from '../src/services/devicePreferences.ts';
test('discretion starts enabled, invalid stored settings never silently remove the lock',()=>{
  const prefs=readPreferences(null);
  assert.ok(prefs.discreet);
  assert.throws(()=>readPreferences('{}'));
  assert.throws(()=>readPreferences('invalid'));
  assert.equal(readPreferences(JSON.stringify({...prefs,lock:true})).lock,true);
});
test('discreet notification removes content, time and category',()=>{
  const item={id:2,kind:'MESSAGE',title:'Demo',message:'Private',createdAt:'2026-01-01'};
  assert.deepEqual(redact(item),{id:2,kind:'PRIVATE',title:'Amani',message:'Vous avez une notification.',createdAt:null});
  assert.equal(item.title,'Demo');
});
