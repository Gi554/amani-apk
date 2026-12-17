import test from 'node:test';
import assert from 'node:assert/strict';
import { createResources } from '../src/services/resources.ts';
const live={id:4,title:'Demo',content_type:'PODCAST',is_active:true,is_published:true};
test('rejects mismatched details and ignores invalid external links',async()=>{
  const api=createResources(async()=>({status:200,data:{...live,id:9,title:'Demo',content_type:'VIDEO',url:'file:///test'}}));
  assert.equal((await api.detail(9)).url,null);
  await assert.rejects(api.detail(2),/wrong-resource/);
});
test('maps nested and numeric content IDs',async()=>{
  const api=createResources(async()=>({status:200,data:{results:[{content:2},{content:{id:3}}]}}));
  assert.deepEqual(await api.favorites([2,3]),[2,3]);
});
test('does not toggle twice on a double tap',async()=>{
  let calls=0;
  const api=createResources(async()=>({status:200,data:live}),async()=>{calls++;return {status:200,data:{is_favorite:false}}});
  const first=api.toggle(4);
  await assert.rejects(api.toggle(4),/in-progress/);
  assert.equal(await first,false);assert.equal(calls,1);
});

test('accepts a hosted podcast returned as file_url',async()=>{
  const file_url='https://api-test.amanibj.com/media/demo.mp3';
  const api=createResources(async()=>({status:200,data:{...live,file_url}}));
  assert.equal((await api.detail(4)).file,file_url);
});
test('only active published rows can reach list, detail or favorite writes',async()=>{
  for(const flags of [{is_active:false},{is_published:false},{is_published:'true'},{is_active:1},{is_active:null},{is_published:undefined}]){
    const hidden={...live,...flags,title:'Private',file:'/media/private.pdf'};
    const api=createResources(async path=>({status:200,data:path==='/api/contents/'?
      {results:[hidden,{...live,id:7},live,null]}:hidden}),()=>assert.fail('forbidden write'));
    const rows=await api.list();
    assert.deepEqual(rows.map(row=>row.id),[7]);
    assert.doesNotMatch(JSON.stringify(rows),/Private|private/);
    await assert.rejects(api.detail(4),/resource-unavailable/);
    await assert.rejects(api.toggle(4),/resource-unavailable/);
  }
});
test('favorites are intersected with visible contents and discard stale nested records',async()=>{
  const api=createResources(async()=>({status:200,data:[{content:2},{content:8},{content:{id:3,is_active:false}},
    {content:{id:4,is_published:false}},{content:{...live,id:5}},{content:5},null]}));
  assert.deepEqual(await api.favorites([2,3,4,5]),[2,5]);
});
test('withdrawal or cancellation between listing and action prevents favorite submission',async()=>{
  let row=live;
  const api=createResources(async path=>({status:200,data:path==='/api/contents/'?[row]:row}),()=>assert.fail());
  assert.equal((await api.list()).length,1);
  row={...row,is_published:false};
  await assert.rejects(api.toggle(4),/resource-unavailable/);
  row=live;
  await assert.rejects(api.toggle(4,AbortSignal.abort()));
});
