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
