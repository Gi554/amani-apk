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
test('saving an avatar sends the drawing only and checks the reply',async()=>{
  const sent=[];
  let answer=row;
  const api=createIdentity(get,async(path,body)=>{
    sent.push([path,body]);
    return {status:200,data:{patient:{...answer,...body}}};
  });
  await api.saveAvatar('amani_sun_violet_glasses');
  assert.deepEqual(sent,[['/api/patients/3/update/',{avatar_preset_id:'amani_sun_violet_glasses'}]]);
  answer={...row,id:4};
  await assert.rejects(api.saveAvatar('amani_sun_violet_glasses'),/not-confirmed/);
  for(const id of ['','../x','a'.repeat(51)])await assert.rejects(api.saveAvatar(id),/invalid-avatar/);
  assert.equal(sent.length,2);
});
test('an ignored or refused avatar is never reported as saved',async()=>{
  for(const reply of [{status:200,data:{patient:row}},{status:200,data:null},{status:400,data:{}}]){
    await assert.rejects(createIdentity(get,async()=>reply).saveAvatar('amani_cat_mango_none'),/avatar-not-/);
  }
});
