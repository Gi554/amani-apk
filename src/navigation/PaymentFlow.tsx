import {AppState} from 'react-native';
import {paymentResume} from '../services/paymentResume';
import * as store from 'expo-secure-store';
import {useEffect,useRef,useState} from 'react';
import {PaymentPendingScreen,PaymentScreen,PaymentStatusScreen,type PaymentNetwork} from '../screens/booking';
import {formatPrice} from '../components';
import {createPaymentAttempt,paymentQuote,type Stage,type Recovery} from '../services/paymentAttempt';
import type {createMobileMoney} from '../services/mobileMoney';
import type {createConsultations} from '../services/consultations';
import type {Appointment} from './Room';

type Props={visible:boolean;history:Recovery['history'];item:Appointment;gateway:ReturnType<typeof createMobileMoney>;
  agenda:ReturnType<typeof createConsultations>;back:()=>void;busy:(value:boolean)=>void};

export function PaymentFlow({visible,history,item,gateway,agenda,back,busy}:Props){
  const [attempt]=useState(()=>createPaymentAttempt(item,gateway,agenda,{history,store,environment:'test'}));
  const [stage,show]=useState<Stage|'checking'>('checking');
  const [working,setWorking]=useState(false);
  const [invalid,setInvalid]=useState(false);
  const pending=useRef(false);
  const [resumed,setResumed]=useState(false);
  const quote=paymentQuote(item);
  const [resume]=useState(paymentResume);
  const [foreground,setForeground]=useState(AppState.currentState==='active');
  useEffect(()=>{
    const sub=AppState.addEventListener('change',state=>{
      if(state!=='active')resume.away();
      setForeground(state==='active');
    });
    setForeground(AppState.currentState==='active');
    return ()=>sub.remove();
  },[resume]);
  useEffect(()=>{
    if(!visible||!foreground){resume.away();return;}
    if(AppState.currentState==='active'&&resume.ready(stage,working||pending.current)){
      // Deliberately omit the payment input. Only reconcile the existing attempt.
      void run();
    }
  },[visible,foreground,stage,working,resume]);
  useEffect(()=>{
    let live=true;
    let timer:ReturnType<typeof setTimeout>|undefined;
    function check(){
      attempt.run().then(result=>{if(live){setResumed(result==='pending');show(result);}}).catch(e=>{
        if(!live)return;
        // The screen was reopened before its previous check ended.
        if(e instanceof Error&&e.message==='payment-in-progress')timer=setTimeout(check,500);
        else show('unknown');
      });
    }
    check();
    return ()=>{live=false;clearTimeout(timer);};
  },[attempt]);
  function leave(){if(!pending.current)back();}
  async function run(input?:{network:PaymentNetwork;phone:string}){
    if(pending.current)return;
    pending.current=true;
    busy(true);setWorking(true);setInvalid(false);
    try{
      const result=await attempt.run(input);
      setResumed(result==='pending'&&(!input||attempt.recovered()));
      show(result);
    }catch(e){
      if(e instanceof Error&&e.message==='invalid-phone')setInvalid(true);
      else show('unknown');
    }finally{pending.current=false;setWorking(false);busy(false);}
  }
  if(stage==='pending'&&!resumed&&quote)return <PaymentPendingScreen amount={formatPrice(quote.price,quote.currency)}
    onCheck={()=>void run()} checking={working} onLater={leave}/>;
  if(stage==='form'&&quote)return <PaymentScreen {...quote} professionalName={item.professionalName||'Spécialiste'}
    date={item.date} submitting={working} error={invalid?'invalid-phone':null} onSubmit={run} onLater={leave} onBack={leave}/>;
  // Without a valid price, a form or a pending payment cannot be shown: never suggest paying again.
  const status=stage==='pending'&&resumed?'waiting':stage==='form'||stage==='pending'?'unknown':stage;
  // run() without input only reads the current state. It never starts a payment.
  return <PaymentStatusScreen status={status} busy={working} onAgenda={leave}
    onRetry={stage==='form'||stage==='changed'||stage==='failed'||stage==='paid'?undefined:()=>void run()}/>;
}
