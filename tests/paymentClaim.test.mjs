import assert from 'node:assert/strict';
import test from 'node:test';
import {createPaymentClaim} from '../src/services/paymentClaim.ts';
const values={reason:'Autre chose',message:'Un problème de paiement',reference:'DEMO',email:'demo@example.org'};
test('posts only the reviewed fields, once, for the selected reference',async()=>{
  const calls=[];
  const send=createPaymentClaim(async(path,body)=>{calls.push({path,body});return {status:201,data:{id:2}};});
  assert.equal(await send('other',values),'failed');
  const result=send('DEMO',{...values,privateNote:'hidden'});
  assert.equal(await send('DEMO',values),'failed');
  assert.equal(await result,'sent');
  assert.deepEqual(calls,[{path:'/api/contact/',body:{name:'Utilisateur Amani',email:values.email,
    subject:values.reason,message:'Référence du paiement : DEMO\n\n'+values.message}}]);
});
test('distinguishes recorded contact messages from generic gateway errors',async()=>{
  for(const [status,data,expected] of [[201,{},'failed'],[502,null,'failed'],
    [502,{error:'Votre message a ete enregistre, mais ...'},'recorded'],[429,{},'failed']]){
    assert.equal(await createPaymentClaim(async()=>({status,data}))('DEMO',values),expected);
  }
});
