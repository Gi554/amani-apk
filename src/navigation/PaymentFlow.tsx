import {AppState} from 'react-native';
import {paymentResume} from '../services/paymentResume';
import * as store from 'expo-secure-store';
import {useEffect,useRef,useState} from 'react';
import {PaymentPendingScreen,PaymentScreen,type PaymentNetwork} from '../screens/booking';
import {AmaniText,Band,Button,Screen,formatPrice} from '../components';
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
  if(stage==='checking'||stage==='unknown')return <Screen><Band top bottom grow>
    <AmaniText variant="heading">{stage==='checking'?'Vérification du paiement…':
      'Paiement non confirmé. Ne payez pas une deuxième fois. Consultez vos paiements ou vérifiez à nouveau dans quelques minutes.'}</AmaniText>
    {stage==='unknown'&&<Button label="Vérifier à nouveau" loading={working} onPress={()=>void run()}/>}
    <Button label="Retour à l’agenda" onPress={leave} disabled={working}/>
  </Band></Screen>;
  if(stage==='refused'||stage==='unavailable')return <Screen><Band top bottom grow>
    <AmaniText variant="heading">{stage==='refused'?'La demande de paiement n’a pas été acceptée. Aucun paiement n’a été lancé.':
      'Impossible de vérifier l’état du paiement. Vérifiez votre connexion, puis réessayez.'}</AmaniText>
    <Button label="Réessayer" loading={working} onPress={()=>void run()}/>
    <Button label="Retour à l’agenda" onPress={leave} disabled={working}/>
  </Band></Screen>;
  if(stage==='pending'&&resumed)return <Screen><Band top bottom grow>
    <AmaniText variant="heading">Un paiement est déjà en attente pour ce rendez-vous.</AmaniText>
    <AmaniText>Ne payez pas une deuxième fois. Vous pouvez vérifier le résultat ici ou revenir plus tard.</AmaniText>
    <Button label="Vérifier le paiement" loading={working} onPress={()=>void run()}/>
    <Button label="Retour à l’agenda" onPress={leave} disabled={working}/>
  </Band></Screen>;
  if(stage==='pending'&&quote)return <PaymentPendingScreen amount={formatPrice(quote.price,quote.currency)}
    onCheck={()=>void run()} checking={working} onLater={leave}/>;
  if(stage==='form'&&quote)return <PaymentScreen {...quote} professionalName={item.professionalName||'Spécialiste'}
    date={item.date} submitting={working} error={invalid?'invalid-phone':null} onSubmit={run} onLater={leave} onBack={leave}/>;
  const message=stage==='paid'?'Le paiement est confirmé dans votre agenda.':
    stage==='changed'?'Les informations du rendez-vous ont changé. Aucune demande de paiement n’a été envoyée.':
    stage==='failed'?'Le paiement a été refusé. Vérifiez votre historique avant de réessayer.':
    'Paiement non confirmé. Vérifiez votre historique et vos messages Mobile Money avant de recommencer.';
  return <Screen><Band top bottom grow><AmaniText variant="heading">{message}</AmaniText>
    <Button label="Retour à l’agenda" onPress={leave}/></Band></Screen>;
}
