import {useEffect,useRef,useState} from 'react';
import {AppState,BackHandler} from 'react-native';
import {AmaniText,Band,Button,Screen,TextField,TextLink,TopBar,formatPrice} from '../components';
import {NetworkTiles} from '../screens/booking/NetworkTiles';
import {spacing} from '../theme';
import {spiritualPrice,type createUnlockAttempt,type UnlockInput,type UnlockState} from '../services/chatUnlock';

type Props={create:()=>ReturnType<typeof createUnlockAttempt>;name:string;
  back:()=>void;help:()=>void;covered:boolean};
const amount=formatPrice(spiritualPrice,'XOF');
export function ChatUnlockFlow({create,name,back,help,covered}:Props){
  const [attempt]=useState(create);
  const exit=useRef(back);
  exit.current=back;
  const [stage,setStage]=useState<UnlockState|'checking'>('checking');
  const [network,select]=useState<UnlockInput['network']>('mtn');
  const [phone,setPhone]=useState('');
  const [busy,setBusy]=useState(false);
  const request=useRef<AbortController|null>(null);
  const [foreground,setForeground]=useState(AppState.currentState==='active');
  function close(){if(!request.current)exit.current();}
  async function run(input?:UnlockInput){
    if(covered||AppState.currentState!=='active'||request.current)return;
    const c=new AbortController();
    request.current=c;setBusy(true);
    try{
      const result=await attempt.run(c.signal,input);
      if(c.signal.aborted&&request.current===c){
        setStage('unknown');setPhone('');
      }else if(!c.signal.aborted){
        if(result!=='invalid')setPhone('');
        setStage(result);
      }
    }finally{
      if(request.current===c){request.current=null;setBusy(false);}
    }
  }
  useEffect(()=>{
    const sub=AppState.addEventListener('change',value=>{
      if(value!=='active')request.current?.abort();
      setForeground(value==='active');
    });
    const hardware=BackHandler.addEventListener('hardwareBackPress',()=>{close();return true;});
    return ()=>{sub.remove();hardware.remove();request.current?.abort();request.current=null;};
  },[]);
  useEffect(()=>{
    if(covered||!foreground)request.current?.abort();
    else if(!busy&&stage!=='open'&&stage!=='failed')void run();
  },[covered,foreground]);
  const form=stage==='ready'||stage==='invalid';
  return <Screen>
    <Band top color="lavender">
      <TopBar onBack={close}/>
      <AmaniText variant="heading">Messagerie avec {name}</AmaniText>
      <AmaniText>Environnement de test · FeexPay</AmaniText>
    </Band>
    <Band bottom grow style={{gap:spacing.md}}>
      {form?<SpiritualOffer/>:<AmaniText variant="heading">{messages[stage]}</AmaniText>}
      {form&&<>
        <NetworkTiles selected={network} onSelect={select}/>
        <TextField label="Numéro de test Mobile Money" value={phone} onChangeText={setPhone}
          keyboardType="phone-pad" autoComplete="off" hint="Utilisez un numéro de simulation."
          error={stage==='invalid'?'Entrez dix chiffres commençant par 01.':undefined}/>
        <Button label={'Simuler le paiement de '+amount} loading={busy}
          onPress={()=>void run({network,phone})}/>
      </>}
      {(stage==='pending'||stage==='unknown')&&
        <Button label="Vérifier mon accès" loading={busy} onPress={()=>void run()}/>}
      <Button variant="outline" label="Retour à la discussion" onPress={close} disabled={busy}/>
      <TextLink label="Ouvrir l’aide" onPress={help}/>
    </Band>
  </Screen>;
}
function SpiritualOffer(){
  return <>
    <AmaniText variant="figure">{amount}</AmaniText>
    <AmaniText>Simulation de 30 jours de messagerie avec ce référent spirituel.</AmaniText>
  </>;
}
const messages={
  checking:'Vérification de votre accès…',
  pending:'Validation en attente. Vérifiez votre téléphone avant de revenir ici.',
  unknown:'Accès non confirmé. Vérifiez vos paiements avant toute nouvelle demande.',
  failed:'Paiement refusé. Retrouvez le détail dans vos paiements.',
  open:'Vous pouvez reprendre la discussion.',
  help:'L’aide est accessible sans paiement.',
  changed:'Votre accès a changé. Revenez à la discussion pour l’actualiser.'
};
