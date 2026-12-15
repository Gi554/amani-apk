import test from 'node:test';
import assert from 'node:assert/strict';
import {createVisibility} from '../src/services/visibility.ts';
test('changes only the chosen record and never transmits notes or answers',async()=>{
  const calls=[];
  const update=createVisibility(async(path,body)=>{
    calls.push([path,body]);
    return {status:200,data:{id:7,...body}};
  });
  await update('day',7,true);
  await update('result',7,false);
  assert.deepEqual(calls,[
    ['/api/patients/me/emotional-entries/7/',{visibility:'SHARED_WITH_PRO'}],
    ['/api/patients/me/psychological-results/7/visibility/',{visibility:'PRIVATE'}]
  ]);
});
test('rejects concurrent changes, wrong records and unconfirmed privacy',async()=>{
  const update=createVisibility(async()=>({status:200,data:{id:2,visibility:'SHARED_WITH_PRO'}}));
  const first=update('day',2,true);
  await assert.rejects(update('day',2,false),/progress/);
  await first;
  await assert.rejects(update('result',2,false),/unconfirmed/);
  await assert.rejects(update('day',3,true),/unconfirmed/);
  await assert.rejects(update('result',0,true),/invalid/);
});
