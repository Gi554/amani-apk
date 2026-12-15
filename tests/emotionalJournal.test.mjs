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
test('private editing explicitly requests privacy and sends all chosen words',async()=>{
  const journal=createEmotionalJournal(null,()=>assert.fail(),async(path,body)=>{
    assert.equal(path,'/api/patients/me/emotional-entries/2/');
    assert.equal(body.visibility,'PRIVATE');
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

test('sharing at creation requires a separate confirmation path, never a form flag alone',async()=>{
  const requests=[];
  const journal=createEmotionalJournal(null,async(path,body)=>{
    requests.push(body);
    return {status:201,data:{...body,id:2,local_date:'2026-12-15'}};
  });
  const values={...entry,shared:true,emotions:['calme'],contextTags:['sport']};
  assert.equal((await journal.save(values)).shared,false);
  assert.equal((await journal.saveAfterShareConfirmation(values)).shared,true);
  assert.deepEqual(requests.map(body=>body.visibility),['PRIVATE','SHARED_WITH_PRO']);
  assert.equal('shared' in requests[1],false);
});

test('editing and sharing is one confirmed write for the correct day',async()=>{
  const journal=createEmotionalJournal(null,assert.fail,async(path,body)=>{
    assert.equal(path,'/api/patients/me/emotional-entries/2/');
    assert.equal(body.visibility,'SHARED_WITH_PRO');
    return {status:200,data:{...body,id:2,local_date:'2026-12-15',visibility:'PRIVATE'}};
  });
  await assert.rejects(journal.saveAfterShareConfirmation(entry,2),/unexpected-visibility/);
});
