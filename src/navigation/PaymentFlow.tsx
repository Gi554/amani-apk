import {useRef,useState} from 'react';
import {PaymentPendingScreen,PaymentScreen,type PaymentNetwork} from '../screens/booking';
import {AmaniText,Band,Button,Screen,formatPrice} from '../components';
import {createPaymentAttempt,paymentQuote,type Stage} from '../services/paymentAttempt';
import type {createMobileMoney} from '../services/mobileMoney';
import type {createConsultations} from '../services/consultations';
import type {Appointment} from './Room';

type Props={item:Appointment;gateway:ReturnType<typeof createMobileMoney>;
  agenda:ReturnType<typeof createConsultations>;back:()=>void;busy:(value:boolean)=>void};

export function PaymentFlow({item,gateway,agenda,back,busy}:Props){
  const [attempt]=useState(()=>createPaymentAttempt(item,gateway,agenda));
  const [stage,show]=useState<Stage>('form');
  const [working,setWorking]=useState(false);
  const [invalid,setInvalid]=useState(false);
  const [checked,setChecked]=useState(false);
  const pending=useRef(false);
  const quote=paymentQuote(item);
  function leave(){if(!pending.current)back();}
  async function run(input?:{network:PaymentNetwork;phone:string}){
    if(pending.current)return;
    pending.current=true;
    busy(true);setWorking(true);setInvalid(false);
    try{
      show(await attempt.run(input));
      setChecked(!input);
    }catch(e){
      if(e instanceof Error&&e.message==='invalid-phone')setInvalid(true);
      else show('unknown');
    }finally{pending.current=false;setWorking(false);busy(false);}
  }
  if(stage==='pending'&&quote)return <PaymentPendingScreen amount={formatPrice(quote.price,quote.currency)}
    onCheck={()=>void run()} checking={working} stillPending={checked} onLater={leave}/>;
  if(stage==='form'&&quote)return <PaymentScreen {...quote} professionalName={item.professionalName||'Spécialiste'}
    date={item.date} submitting={working} error={invalid?'invalid-phone':null} onSubmit={run} onLater={leave} onBack={leave}/>;
  const message=stage==='paid'?'Le paiement est confirmé dans votre agenda.':
    stage==='changed'?'Les informations du rendez-vous ont changé. Aucune demande de paiement n’a été envoyée.':
    stage==='failed'?'Le paiement a été refusé. Vérifiez votre historique avant de réessayer.':
    'Paiement non confirmé. Vérifiez votre historique et vos messages Mobile Money avant de recommencer.';
  return <Screen><Band top bottom grow><AmaniText variant="heading">{message}</AmaniText>
    <Button label="Retour à l’agenda" onPress={leave}/></Band></Screen>;
}
