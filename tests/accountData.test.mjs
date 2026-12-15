import assert from 'node:assert/strict';
import test from 'node:test';
import {createAccountData} from '../src/services/accountData.ts';

test('only hands valid exports to the chosen destination',async()=>{
  const data={export:{plateforme:'AMANI'},compte:{},journal:[]};
  const api=createAccountData(async path=>{
    assert.equal(path,'/api/me/data-export/');
    return {status:200,data};
  });
  assert.ok(await api.copy(async text=>{assert.deepEqual(JSON.parse(text),data);return true;}));
  assert.equal(await api.copy(async()=>false),false);
  await assert.rejects(createAccountData(async()=>({status:200,data:{}})).copy(()=>assert.fail()),/invalid/);
});
test('sends erasure once and distinguishes wrong passwords from unconfirmed responses',async()=>{
  let calls=0;
  const api=createAccountData(null,async(path,body)=>{
    assert.equal(path,'/api/me/delete-account/');
    assert.deepEqual(body,{password:'demo'});
    calls++;
    return {status:200,data:{message:'ok'}};
  });
  const first=api.erase('demo');
  await assert.rejects(api.erase('demo'),/busy/);
  assert.equal(await first,'deleted');
  assert.equal(calls,1);
  assert.equal(await createAccountData(null,async()=>({status:400})).erase('demo'),'wrong-password');
  await assert.rejects(createAccountData(null,async()=>({status:503})).erase('demo'),/unconfirmed/);
});
