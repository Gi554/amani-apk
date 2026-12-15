import test from 'node:test';
import assert from 'node:assert/strict';
import {createPages} from '../src/services/pages.ts';
const page={title:'Demo',content:'example',pinned:true};
const row={...page,id:7,is_pinned:true,local_date:'2026-12-15'};
test('list maps private pages',async()=>{
  const [value]=await createPages(async()=>({status:200,data:[row]})).list();
  assert.equal(value.pinned,true);assert.equal(value.date,row.local_date);
});
test('new page only sends supported fields',async()=>{
  const api=createPages(null,async(path,data)=>{
    assert.deepEqual(data,{title:'Demo',content:'example',is_pinned:true});
    return {status:201,data:row};
  });
  assert.equal((await api.save({...page,extra:'private'})).id,7);
});
test('invalid updates do not create new pages',async()=>{
  const api=createPages(null,()=>assert.fail(),async path=>{
    assert.equal(path,'/api/patients/me/journal-notes/7/');return {status:200,data:row};
  });
  assert.equal((await api.save(page,7)).id,7);
  await assert.rejects(api.save({...page,content:' '}),/invalid-page/);
  await assert.rejects(api.save(page,0),/invalid-id/);
});
