import test from 'node:test';
import assert from 'node:assert/strict';
import {createPaymentAttempt as attempt,paymentQuote} from '../src/services/paymentAttempt.ts';
import {createMobileMoney} from '../src/services/mobileMoney.ts';
import {createConsultations} from '../src/services/consultations.ts';
const row={id:4,mode:'VIDEO',status:'CONFIRMED',payment_required:true,
  connection_detail:{professional_detail:{current_price:'4000.00',price_currency:'XOF'}}};
const appointment=await createConsultations(async()=>({status:200,data:row})).detail(4);
const input={phone:'0100000000',network:'mtn'};
const verify={detail:async()=>appointment};
function setup(){
  const data=new Map();
  const store={
    getItemAsync:async k=>data.get(k)??null,
    setItemAsync:async(k,v)=>{data.set(k,v);},
    deleteItemAsync:async k=>{data.delete(k);}
  };
  const rows=[];
  return {store,history:async()=>rows,environment:'test',data,rows};
}
const createPaymentAttempt=(item,gateway,agenda)=>attempt(item,gateway,agenda,setup());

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

const transaction={id:5,consultation:4,purpose:'CONSULTATION',reference:'test5',currency:'XOF',amount:'4000',status:'PENDING'};
test('lost response survives restart, waits for history, and only refreshes the original payment',async()=>{
  const state=setup(),paths=[];
  let paid=false;
  const gateway=createMobileMoney(async path=>{
    paths.push(path);
    if(path.endsWith('/pay/'))throw Error('offline');
    return {status:200,data:{...transaction,status:paid?'SUCCESS':'PENDING'}};
  });
  const agenda={detail:async()=>paid?{...appointment,paymentStatus:'PAID',paymentRequired:false}:appointment};
  const restart=()=>attempt(appointment,gateway,agenda,state);
  assert.equal(await restart().run(input),'unknown');
  assert.match([...state.data.values()].join(),/^0:\d+$/);
  assert.equal(await restart().run(),'unknown');
  assert.equal(await restart().run(input),'unknown');
  state.rows.push(transaction);
  const recovered=restart();
  assert.equal(await recovered.run(),'pending');
  assert.equal(await recovered.run(input),'pending');
  paid=true;
  assert.equal(await recovered.run(),'paid');
  assert.equal(state.data.size,0);
  assert.deepEqual(paths,['/api/consultations/4/pay/','/api/payments/test5/refresh/','/api/payments/test5/refresh/']);
});

test('an older failure never clears a newer attempt and a verified refusal allows a fresh form',async()=>{
  const state=setup();
  state.rows.push({...transaction,id:2,status:'FAILED'});
  const gateway=createMobileMoney(async path=>{
    if(path.endsWith('/pay/'))throw Error('timeout');
    return {status:200,data:{...transaction,status:'FAILED'}};
  });
  const restart=()=>attempt(appointment,gateway,verify,state);
  assert.equal(await restart().run(input),'unknown');
  assert.equal(await restart().run(),'unknown');
  state.rows.push({...transaction,status:'FAILED'});
  assert.equal(await restart().run(),'failed');
  assert.equal(await restart().run(),'form');
});

test('cannot submit with incomplete, conflicting, refunded or differently priced history',async()=>{
  for(const rows of [[{...transaction,consultation:undefined}],[transaction,{...transaction,id:6}],
    [{...transaction,status:'REFUNDED'}],[{...transaction,amount:'5000'}]]){
    let sent=0;
    const state=setup();state.rows.push(...rows);
    const gateway=createMobileMoney(async()=>{sent++;throw Error();});
    assert.equal(await attempt(appointment,gateway,verify,state).run(input),'unknown');
    assert.equal(sent,0);
  }
});
test('a storage failure blocks charging and invalid input does not strand the user',async()=>{
  let sent=0;
  const state=setup(),gateway=createMobileMoney(async()=>{sent++;throw Error();});
  const restart=()=>attempt(appointment,gateway,verify,state);
  await assert.rejects(restart().run({...input,phone:'x'}),/invalid-phone/);
  assert.equal(await restart().run(),'form');
  state.store.setItemAsync=async()=>{throw Error('locked');};
  assert.equal(await restart().run(input),'unknown');
  assert.equal(sent,0);
});
test('simultaneous screens cannot initiate twice for one consultation',async()=>{
  const state=setup();
  let count=0;
  const gateway=createMobileMoney(async()=>{count++;return {status:202,data:transaction};});
  const first=attempt(appointment,gateway,verify,state).run(input);
  await assert.rejects(attempt(appointment,gateway,verify,state).run(input),/payment-in-progress/);
  assert.equal(await first,'pending');
  assert.equal(count,1);
});

test('a transaction appearing between the form and submit is checked instead of charged',async()=>{
  const state=setup(),paths=[];
  const gateway=createMobileMoney(async path=>{paths.push(path);return {status:202,data:transaction};});
  const a=attempt(appointment,gateway,verify,state);
  assert.equal(await a.run(),'form');
  state.rows.push(transaction);
  assert.equal(await a.run(input),'pending');
  assert.equal(a.recovered(),true);
  assert.deepEqual(paths,['/api/payments/test5/refresh/']);
});
