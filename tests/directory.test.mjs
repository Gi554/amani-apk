import test from 'node:test';
import assert from 'node:assert/strict';
import { createDirectory } from '../src/services/directory.ts';
const row={slug:'demo-1',full_name:'Demo',languages:['Fon','Français'],current_price:'8000.00',
  consultation_price:'10000.00',is_available:false};
test('preserves exact amount and availability',async()=>{
  const api=createDirectory(async path=>{
    assert.equal(path,'/api/public/professionals/');return {status:200,data:[row]};
  });
  const [p]=await api.list();assert.equal(p.price,'8000.00');assert.equal(p.available,false);
  assert.equal(p.currency,null);assert.deepEqual(p.languages,row.languages);
});
test('verifies detail path and response identity',async()=>{
  const api=createDirectory(async path=>({status:200,data:row}));
  assert.equal((await api.detail('demo-1')).name,'Demo');
  await assert.rejects(api.detail('../invalid'),/invalid-slug/);
  await assert.rejects(api.detail('other'),/invalid-professional/);
});
test('distinguishes empty directory from missing profile',async()=>{
  assert.deepEqual(await createDirectory(async()=>({status:200,data:[]})).list(),[]);
  await assert.rejects(createDirectory(async()=>({status:404})).detail('gone'),/professional-not-found/);
});
test('keeps certification titles once and ignores anything that is not a title',async()=>{
  const read=async certifications=>(await createDirectory(async()=>({status:200,data:{...row,certifications}})).detail('demo-1')).certifications;
  assert.deepEqual(await read([' Diplôme fictif ','','Diplôme fictif','Autre titre',null,{document:'private'}]),['Diplôme fictif','Autre titre']);
  assert.deepEqual(await read(undefined),[]);
  assert.deepEqual(await read('Diplôme fictif'),[]);
});
