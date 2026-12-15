import test from 'node:test';
import assert from 'node:assert/strict';
import {createApi} from '../src/api/http.ts';
import {createPaymentAttempt} from '../src/services/paymentAttempt.ts';
import {createConsultations} from '../src/services/consultations.ts';
import {createPaymentHistory} from '../src/services/paymentHistory.ts';
import {createMobileMoney} from '../src/services/mobileMoney.ts';
import {createPaymentClaim} from '../src/services/paymentClaim.ts';

const input={network:'mtn',phone:'0100000000'};
const payment={id:1,reference:'TEST-1',consultation:4,purpose:'CONSULTATION',amount:'4000.00',
  currency:'XOF',status:'PENDING',created_at:'2026-12-15'};
const pay='/api/consultations/4/pay/';
const refresh='/api/payments/TEST-1/refresh/';
async function setup(reply){
  const calls=[],rows=[],data=new Map();
  const visit={id:4,status:'CONFIRMED',mode:'VIDEO',payment_required:true,
    connection_detail:{professional_detail:{current_price:'4000.00',price_currency:'XOF'}}};
  const api=createApi('https://demo.invalid',async(url,init)=>{
    const path=new URL(url).pathname;
    calls.push({path,method:init.method,body:init.body&&JSON.parse(init.body)});
    if(path==='/api/consultations/4/')return Response.json(visit);
    if(path==='/api/me/payments/')return Response.json({results:rows});
    if(path===pay)return reply();
    if(path===refresh)return Response.json(rows[0]);
    if(path==='/api/contact/')return Response.json({error:'Votre message a ete enregistre, mais ...'},{status:502});
    return Response.json({}, {status:404});
  });
  const agenda=createConsultations(api.get);
  const item=await agenda.detail(4);
  const history=createPaymentHistory(api.get);
  const store={
    getItemAsync:async k=>data.get(k)??null,
    setItemAsync:async(k,v)=>{data.set(k,v);},
    deleteItemAsync:async k=>{data.delete(k);}
  };
  const open=()=>createPaymentAttempt(item,createMobileMoney(api.post),agenda,{store,history,environment:'test'});
  return {calls,rows,data,visit,open,history,claim:createPaymentClaim(api.post)};
}

for(const mismatch of [{amount:5000},{currency:'EUR'},{amount:null},{amount:'4000.00000000000001'},
  {currency:undefined},{consultation:42}]){
  test('unverified initiation stays blocked across restart: '+Object.keys(mismatch)[0]+' '+Object.values(mismatch)[0],async()=>{
    const {open,calls,data}=await setup(()=>Response.json({...payment,...mismatch,status:'FAILED'},{status:202}));
    const attempt=open();
    assert.equal(await attempt.run(input),'unknown');
    assert.equal(data.size,1);
    assert.equal(await open().run(input),'unknown');
    assert.equal(calls.filter(c=>c.path===pay).length,1);
  });
}

test('an unresolved payment with no consultation ID cannot be ignored',async()=>{
  const {open,calls,rows}=await setup(()=>Response.json(payment,{status:202}));
  rows.push({...payment,consultation:null});
  assert.equal(await open().run(input),'unknown');
  assert.equal(calls.some(c=>c.path===pay),false);
});

test('lost response, restart, confirmation and recorded claim use one original payment',async()=>{
  const {open,rows,visit,history,claim,calls}=await setup(()=>{throw Error('offline');});
  const first=open().run(input);
  await assert.rejects(open().run(input),/payment-in-progress/);
  assert.equal(await first,'unknown');
  rows.push(payment);
  const resumed=open();
  assert.equal(await resumed.run(),'pending');
  rows[0]={...payment,status:'SUCCESS'};
  assert.equal(await resumed.run(),'unknown');
  visit.payment_required=false;
  visit.payment_status='PAID';
  assert.equal(await resumed.run(),'paid');
  const [saved]=await history();
  const values={email:'demo@example.invalid',message:'Vérifier le reçu fictif',reason:'Autre chose',reference:saved.reference};
  const sending=claim(saved.reference,values);
  assert.equal(await claim(saved.reference,values),'failed');
  assert.equal(await sending,'recorded');
  assert.deepEqual(calls.filter(c=>c.method==='POST').map(c=>c.path),[pay,refresh,refresh,refresh,'/api/contact/']);
  assert.equal(calls.at(-1).body.message,'Référence du paiement : TEST-1\n\n'+values.message);
});

test('a pending response for a different price never prompts a second payment',async()=>{
  const {open,calls,rows}=await setup(()=>Response.json({...payment,amount:4500},{status:202}));
  assert.equal(await open().run(input),'unknown');
  rows.push({...payment,amount:'4500.00'});
  assert.equal(await open().run(input),'unknown');
  assert.equal(calls.filter(c=>c.path===pay).length,1);
});

test('a valid integer XOF amount matches a decimal quote and allows status checks',async()=>{
  const {open,calls}=await setup(()=>Response.json({...payment,amount:4000},{status:202}));
  assert.equal(await open().run(input),'pending');
  assert.equal(calls.filter(c=>c.path===pay).length,1);
});
