import test from 'node:test';
import assert from 'node:assert/strict';
import {createPaymentAttempt,paymentQuote} from '../src/services/paymentAttempt.ts';
import {createMobileMoney} from '../src/services/mobileMoney.ts';
import {createConsultations} from '../src/services/consultations.ts';
const row={id:4,mode:'VIDEO',status:'CONFIRMED',payment_required:true,
  connection_detail:{professional_detail:{current_price:'4000.00',price_currency:'XOF'}}};
const appointment=await createConsultations(async()=>({status:200,data:row})).detail(4);
const input={phone:'0100000000',network:'mtn'};
const verify={detail:async()=>appointment};

test('requires a payable visit with a current local price',()=>{
  assert.equal(paymentQuote(appointment).price,'4000.00');
  for(const patch of [{paymentRequired:false},{price:'0'},{price:'4.25'},{currency:null},
    {status:'CANCELLED'},{paymentStatus:'PAID'}]){
    assert.equal(paymentQuote({...appointment,...patch}),null);
  }
});
test('blocks a changed quote before initiation',async()=>{
  const a=createPaymentAttempt(appointment,createMobileMoney(assert.fail),{
    detail:async()=>({...appointment,price:'6000.00'})});
  assert.equal(await a.run(input),'changed');
});
test('checking never initiates again and only a paid appointment confirms payment',async()=>{
  const calls=[];
  let paid=false;
  const gateway=createMobileMoney(async path=>{
    calls.push(path);
    if(calls.length===1)return {status:202,data:{reference:'demo',status:'PENDING'}};
    paid=true;
    return {status:200,data:{reference:'demo',status:'SUCCESS',consultation:4}};
  });
  const a=createPaymentAttempt(appointment,gateway,{detail:async()=>paid?
    {...appointment,paymentRequired:false,paymentStatus:'PAID'}:appointment});
  const first=a.run(input);
  await assert.rejects(a.run(input),/in-progress/);
  assert.equal(await first,'pending');
  assert.equal(await a.run(input),'pending');
  assert.equal(await a.run(),'paid');
  assert.equal(await a.run(input),'paid');
  assert.deepEqual(calls,['/api/consultations/4/pay/','/api/payments/demo/refresh/']);
});
test('a timeout or an unrelated transaction cannot confirm or repeat payment',async()=>{
  let hits=0;
  const a=createPaymentAttempt(appointment,createMobileMoney(async()=>{hits++;throw Error();}),verify);
  assert.equal(await a.run(input),'unknown');
  assert.equal(await a.run(input),'unknown');
  assert.equal(hits,1);
  const gateway=createMobileMoney(async()=>({status:200,data:{reference:'demo',consultation:8,status:'SUCCESS'}}));
  await assert.rejects(gateway.refresh('demo',4),/check-payment-history/);
  assert.equal(await createPaymentAttempt(appointment,gateway,verify).run(input),'unknown');
});
