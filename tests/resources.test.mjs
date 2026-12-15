import test from 'node:test';
import assert from 'node:assert/strict';
import { createResources } from '../src/services/resources.ts';
test('rejects mismatched details and ignores invalid external links',async()=>{
  const api=createResources(async()=>({status:200,data:{id:9,title:'Demo',content_type:'VIDEO',url:'file:///test'}}));
  assert.equal((await api.detail(9)).url,null);
  await assert.rejects(api.detail(2),/wrong-resource/);
});
test('maps nested and numeric content IDs',async()=>{
  const api=createResources(async()=>({status:200,data:{results:[{content:2},{content:{id:3}}]}}));
  assert.deepEqual(await api.favorites(),[2,3]);
});
test('does not toggle twice on a double tap',async()=>{
  let calls=0;
  const api=createResources(null,async()=>{calls++;return {status:200,data:{is_favorite:false}}});
  const first=api.toggle(4);
  await assert.rejects(api.toggle(4),/in-progress/);
  assert.equal(await first,false);assert.equal(calls,1);
});

test('accepts a hosted podcast returned as file_url',async()=>{
  const file_url='https://api-test.amanibj.com/media/demo.mp3';
  const api=createResources(async()=>({status:200,data:{id:4,title:'Demo',content_type:'PODCAST',file_url}}));
  assert.equal((await api.detail(4)).file,file_url);
});
