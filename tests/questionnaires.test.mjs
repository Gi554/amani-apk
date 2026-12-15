import test from 'node:test';
import assert from 'node:assert/strict';
import { createQuestionnaires } from '../src/services/questionnaires.ts';
const form={slug:'demo',questions:[{id:1,min:0,max:3}]};
test('preserves zero and disables both sharing options',async()=>{
  const service=createQuestionnaires(null,async(path,body)=>{
    assert.equal(path,'/api/patients/me/psychological-tests/demo/submit/');
    assert.deepEqual(body,{responses:[{question_id:1,score:0}],visibility:'PRIVATE',share_with_company:false});
    return {status:201,data:{id:3,test_slug:'demo',visibility:'PRIVATE',interpretation_label:'Example'}};
  });
  assert.equal((await service.submit(form,new Map([[1,0]]))).label,'Example');
});
test('rejects incomplete, mismatched and out of range answers locally',async()=>{
  const service=createQuestionnaires(null,async()=>assert.fail());
  for(const answers of [[],[[2,1]],[[1,4]],[[1,1.5]]]){
    await assert.rejects(service.submit(form,new Map(answers)),/invalid-answer|incomplete-test/);
  }
});
test('uses server limits and disclaimer, never scores on device',async()=>{
  const service=createQuestionnaires(async()=>({status:200,data:{slug:'demo',title:'Demo',disclaimer:'Example',
    questions:[{id:1,text:'Example',min_score:1,max_score:7,reverse_scored:true}]}}));
  const loaded=await service.load('demo');
  assert.equal(loaded.questions[0].max,7);assert.equal(loaded.disclaimer,'Example');
  await assert.rejects(service.load('../'),/invalid-slug/);
});
test('blocks duplicate submissions and rejects a shared result',async()=>{
  let count=0;
  const service=createQuestionnaires(null,async()=>{
    count++;
    return {status:201,data:{id:2,test_slug:'demo',visibility:'SHARED_WITH_PRO'}};
  });
  const answers=new Map([[1,0]]);
  const first=service.submit(form,answers);
  await Promise.all([assert.rejects(first,/unexpected-result/),
    assert.rejects(service.submit(form,answers),/submit-in-progress/)]);
  assert.equal(count,1);
});
