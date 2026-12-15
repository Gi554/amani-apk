import test from 'node:test';
import assert from 'node:assert/strict';
import { createEmotionalJournal } from '../src/services/emotionalJournal.ts';
const entry={mood:2,anxiety:5,energy:3,sleep:1};
test('private by default, maps four independent scores',async()=>{
  const service=createEmotionalJournal(null,async(path,body)=>{
    assert.equal(path,'/api/patients/me/emotional-entries/');
    assert.equal(body.visibility,'PRIVATE');assert.equal(body.anxiety_level,5);
    return {status:201,data:{...body,local_date:'2026-01-01',id:1}};
  });
  const result=await service.save({...entry,visibility:'SHARED_WITH_PRO'});
  assert.equal(result.shared,false);assert.equal(result.sleep,1);
});
test('rejects missing scores and long text before upload',async()=>{
  const service=createEmotionalJournal(null,async()=>assert.fail());
  for(const patch of [{sleep:0},{energy:6},{anxiety:1.5},{note:'x'.repeat(2001)}]){
    await assert.rejects(service.save({...entry,...patch}),/invalid-entry/);
  }
});
test('distinguishes empty history and failed reads',async()=>{
  assert.deepEqual(await createEmotionalJournal(async()=>({status:200,data:[]})).history(),[]);
  await assert.rejects(createEmotionalJournal(async()=>({status:503})).history(),/history-unavailable/);
});
test('editing preserves sharing status and sends all chosen words',async()=>{
  const journal=createEmotionalJournal(null,()=>assert.fail(),async(path,body)=>{
    assert.equal(path,'/api/patients/me/emotional-entries/2/');
    assert.equal('visibility' in body,false);
    assert.deepEqual(body.context_tags,['travail']);
    return {status:200,data:{...body,id:2,local_date:'2026-12-15',visibility:'PRIVATE'}};
  });
  const saved=await journal.save({...entry,emotions:['calme'],contextTags:['travail']},2);
  assert.deepEqual(saved.emotions,['calme']);
  assert.deepEqual(saved.contextTags,['travail']);
});
test('refuses invalid edit instead of creating a second entry',async()=>{
  const journal=createEmotionalJournal(null,()=>assert.fail(),()=>assert.fail());
  await assert.rejects(journal.save(entry,-1),/invalid-id/);
});
