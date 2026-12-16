import test from 'node:test';
import assert from 'node:assert/strict';
import {createApi} from '../src/api/http.ts';
import {createPaymentAttempt} from '../src/services/paymentAttempt.ts';
import {createConsultations} from '../src/services/consultations.ts';
import {createPaymentHistory} from '../src/services/paymentHistory.ts';
import {createMobileMoney} from '../src/services/mobileMoney.ts';
import {createPaymentClaim} from '../src/services/paymentClaim.ts';

import {paymentResume} from '../src/services/paymentResume.ts';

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

test('returning from operator confirmation refreshes status once without resending the phone',async()=>{
  const {open,calls,rows,visit}=await setup(()=>Response.json(payment,{status:202}));
  const attempt=open(),resume=paymentResume();
  let stage=await attempt.run(input);
  assert.equal(stage,'pending');
  resume.away();
  rows.push({...payment,status:'SUCCESS'});
  visit.payment_required=false;
  visit.payment_status='PAID';
  for(let i=0;i<3;i++)if(resume.ready(stage,false))stage=await attempt.run();
  assert.equal(stage,'paid');
  const writes=calls.filter(c=>c.method==='POST');
  assert.deepEqual(writes.map(c=>c.path),[pay,refresh]);
  assert.deepEqual(writes[1].body,{});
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

test('a request refused before any payment exists can be tried again at once',async()=>{
  for(const status of [400,401,403,404]){
    let refuse=true;
    const {open,calls,data}=await setup(()=>refuse?Response.json({},{status}):Response.json(payment,{status:202}));
    const attempt=open();
    assert.equal(await attempt.run(input),'refused');
    assert.equal(data.size,0);
    refuse=false;
    assert.equal(await attempt.run(),'form');
    assert.equal(await attempt.run(input),'pending');
    assert.equal(calls.filter(c=>c.path===pay).length,2);
  }
});

test('an unanswered request is released only after a delay and an empty history',async t=>{
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-15')});
  for(const reply of [()=>{throw Error('offline');},()=>Response.json({},{status:503})]){
    const {open,calls,rows}=await setup(reply);
    assert.equal(await open().run(input),'unknown');
    t.mock.timers.tick(4*60_000);
    assert.equal(await open().run(),'unknown');
    t.mock.timers.tick(60_000);
    assert.equal(await open().run(input),'unknown');
    assert.equal(await open().run(),'form');
    assert.equal(calls.filter(c=>c.path===pay).length,1);
    assert.equal(await open().run(input),'unknown');
    rows.push(payment);
    t.mock.timers.tick(60*60_000);
    assert.equal(await open().run(),'pending');
    assert.equal(calls.filter(c=>c.path===pay).length,2);
  }
});

test('an answered but unverified request is never released by time',async t=>{
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-15')});
  for(const patch of [{amount:5000},{consultation:42},{reference:null},{}]){
    const {open,calls}=await setup(()=>Response.json({...payment,...patch},{status:202}));
    await open().run(input);
    t.mock.timers.tick(48*60*60_000);
    assert.equal(await open().run(),'unknown');
    assert.equal(calls.filter(c=>c.path===pay).length,1);
  }
});

test('a phone clock set back restarts the delay instead of blocking for good',async t=>{
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-15')});
  const {open,data}=await setup(()=>{throw Error('offline');});
  data.set('amani.test.payment.v1.4','0:'+(Date.now()+365*86_400_000));
  assert.equal(await open().run(),'unknown');
  t.mock.timers.tick(5*60_000);
  assert.equal(await open().run(),'form');
});

test('a failed check only mentions an unconfirmed payment when one was sent',async()=>{
  const {data,history}=await setup();
  const item={id:4,status:'CONFIRMED',mode:'VIDEO',price:'4000.00',currency:'XOF',paymentRequired:true};
  const store={getItemAsync:async k=>data.get(k)??null,setItemAsync:assert.fail,deleteItemAsync:assert.fail};
  const open=()=>createPaymentAttempt(item,createMobileMoney(assert.fail),
    {detail:async()=>{throw Error('offline');}},{store,history,environment:'test'});
  assert.equal(await open().run(),'unavailable');
  assert.equal(await open().run(input),'unavailable');
  data.set('amani.test.payment.v1.4','0:1');
  assert.equal(await open().run(),'unknown');
});
