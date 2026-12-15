import test from 'node:test';
import assert from 'node:assert/strict';
import {createIdentity} from '../src/services/identity.ts';
const row={id:3,first_name:'Demo',last_name:'Example',pseudonym:'',use_pseudonym:false};
const get=async()=>({status:200,data:row});
test('activating a pseudonym sends only changed fields',async()=>{
  const api=createIdentity(get,async(path,body)=>{
    assert.equal(path,'/api/patients/3/update/');
    assert.deepEqual(body,{use_pseudonym:true,pseudonym:'Lune'});
    return {status:200,data:{patient:{...row,...body}}};
  });
  const data=await api.load();
  await api.save(data,{...data,usePseudonym:true,pseudonym:' Lune '});
  await assert.rejects(api.save(data,{...data,usePseudonym:true}),/invalid-name/);
});
test('checks returned identity and privacy mode',async()=>{
  const api=createIdentity(get,async()=>({status:200,data:{patient:row}}));
  const data=await api.load();
  await assert.rejects(api.save(data,{...data,usePseudonym:true,pseudonym:'Lune'}),/not-confirmed/);
});
