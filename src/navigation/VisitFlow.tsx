import {useReadWindow} from './useReadWindow';
import {onWindowEnd} from '../services/whileActive';
import {createPaymentHistory} from '../services/paymentHistory';
import {PaymentFlow} from './PaymentFlow';
import {paymentQuote} from '../services/paymentAttempt';
import type {createMobileMoney} from '../services/mobileMoney';
import type {Appointment} from './Room';
import {canJoin,canChangeVisit,canMoveVisit,isAlternative,createVisitChanges} from '../services/consultations';
import {useEffect, useRef, useState} from 'react';
import {Alert} from 'react-native';
import {DirectoryScreen, ProfessionalScreen, type DirectoryProfile} from '../screens/directory';
import {AgendaScreen, AppointmentScreen, SlotScreen, type BookingErrorReason, type Consultation,
  type ConsultationMode} from '../screens/booking';
import {AmaniText,Band,Button,Notice,Screen,TopBar,type TabKey} from '../components';
import {moment} from '../screens/booking/format';
import {spacing} from '../theme';
import {createAvailability} from '../services/availability';
import {createBooking} from '../services/booking';
import {photoUrl} from '../services/photoUrl';
import type {createDirectory} from '../services/directory';
import type {createConsultations} from '../services/consultations';

export type Visit =
  | {kind:'home'|'agenda'}
  | {kind:'profile';slug:string}
  | {kind:'slots';person:DirectoryProfile}
  | {kind:'appointment';item:Appointment}
  | {kind:'move';item:Appointment}
  | {kind:'payment';item:Appointment}
  | {kind:'requested';confirmed:boolean};

export function createVisits(directory:ReturnType<typeof createDirectory>,agenda:ReturnType<typeof createConsultations>,
  read:Parameters<typeof createAvailability>[0],write:Parameters<typeof createBooking>[0],origin:string,gateway?:ReturnType<typeof createMobileMoney>){
  const adapt=(p:Awaited<ReturnType<typeof directory.detail>>):DirectoryProfile=>({...p,photoUrl:photoUrl(p.avatarUrl,origin)});
  return {
    list:async(s:AbortSignal)=>(await directory.list(s)).map(adapt),
    detail:async(slug:string,s:AbortSignal)=>adapt(await directory.detail(slug,s)),
    changes:createVisitChanges(agenda,write),
    slots:createAvailability(read),book:createBooking(write),agenda,gateway,history:createPaymentHistory(read)
  };
}
type Props={
  visible:boolean;request:(slug:string)=>void;
  join:(appointment:Appointment)=>void;route:Visit; visits:ReturnType<typeof createVisits>;signedIn:boolean;
  push:(route:Visit)=>void;back:()=>void;help:()=>void;login:()=>void;tab:(key:TabKey)=>void;
  returnToAgenda:(id:number)=>void;
  finish:(confirmed:boolean)=>void;busy:(value:boolean)=>void;
};

function useRequest<T>(visible:boolean,fetcher:(s:AbortSignal)=>Promise<T>){
  const window=useReadWindow(visible);
  const [data,setData]=useState<T>();
  const fetched=useRef<AbortSignal|undefined>(undefined);
  const [error,setError]=useState<string|null>(null);
  const [index,retry]=useState(0);
  useEffect(()=>{
    if(!window||window.aborted)return;
    fetched.current=window;
    const c=new AbortController();
    setData(undefined);setError(null);
    fetcher(c.signal).then(value=>{if(!c.signal.aborted)setData(value);}).catch(()=>{
      if(!c.signal.aborted)setError('Chargement impossible. Vérifiez votre connexion.');
    });
    return onWindowEnd(window,()=>c.abort());
  },[index,window]);
  const current=()=>!!window&&!window.aborted&&window===fetched.current;
  return {data:current()?data:undefined,error:current()?error:null,current,
    loading:!current()||(data===undefined&&!error),onRetry:()=>retry(n=>n+1)};
}

export function VisitFlow(props:Props){
  const {route,visits,push,tab,help,back}=props;
  const [reason,setReason]=useState<BookingErrorReason|null>(null);
  const [sending,setSending]=useState(false);
  const savingVisit=useRef(false);
  async function changeVisit(item:Appointment,slot?:Parameters<typeof visits.changes.reschedule>[1]){
    if(savingVisit.current||!props.signedIn||!request.current())return;
    savingVisit.current=true;
    props.busy(true);
    setSending(true);
    let refreshSlots=false;
    try{
      if(slot){
        const changed=await visits.changes.reschedule(item,slot);
        if(changed.status==='CONFIRMED')Alert.alert('Rendez-vous déplacé');
        else Alert.alert('Demande envoyée','Le nouvel horaire attend la confirmation du spécialiste.');
      }else{
        await visits.changes.cancel(item);
        Alert.alert('Rendez-vous annulé');
      }
    }catch(e){
      if(slot&&e instanceof Error&&['slot-conflict','invalid-slot'].includes(e.message)){
        refreshSlots=true;
        setReason('slot-conflict');
        onRetry();
        return;
      }
      const message=slot?'Déplacement non confirmé':'Annulation non confirmée';
      Alert.alert(e instanceof Error&&e.message==='visit-changed'?'Le rendez-vous a changé':message,
        'Vérifiez votre agenda avant de recommencer.');
    }finally{
      savingVisit.current=false;
      props.busy(false);
      setSending(false);
      if(!refreshSlots)props.returnToAgenda(item.id);
    }
  }
  const request=useRequest(props.visible,async signal=>{
    switch(route.kind){
      case 'home':return {people:await visits.list(signal)};
      case 'profile':return {person:await visits.detail(route.slug,signal)};
      case 'slots':return {slots:await visits.slots(route.person.slug,signal)};
      case 'move':{
        const item=route.item;
        if(!props.signedIn||!canMoveVisit(item))throw Error('invalid-visit');
        const slots=await visits.slots(String(item.professionalId),signal);
        return {slots:slots.filter(slot=>isAlternative(item,slot))};
      }
      case 'appointment':return {appointment:await visits.agenda.detail(route.item.id,signal)};
      case 'agenda':return {agenda:await visits.agenda.list(signal)};
      default:return {};
    }
  });
  const {data,error,loading,onRetry}=request;
  const common={onBack:back,onHelp:help,onSelectTab:tab,error,loading,onRetry};
  if(route.kind==='home')return <DirectoryScreen {...common} visitor={!props.signedIn} professionals={data?.people??[]}
    onOpen={slug=>push({kind:'profile',slug})}/>;
  if(route.kind==='profile')return <ProfessionalScreen {...common} profile={data?.person??null}
    onMessage={slug=>{
      if(!props.signedIn)return props.login();
      if(!data?.person||data.person.slug!==slug)return;
      Alert.alert('Écrire à '+data.person.name+' ?', 'Si vous n’êtes pas déjà en lien, une demande sera envoyée sur le serveur de test. Vous pourrez écrire après acceptation.',[
        {text:'Annuler',style:'cancel'},{text:'Continuer',onPress:()=>{if(request.current())props.request(slug);}}
      ]);
    }}
    onBook={()=>{
      if(!props.signedIn)return props.login();
      if(data?.person)push({kind:'slots',person:data.person});
    }}/>;
  if(route.kind==='agenda')return <AgendaScreen {...common} consultations={data?.agenda??[]}
    onFindProfessional={()=>push({kind:'home'})}
    onOpen={id=>{
      const item=data?.agenda?.find(r=>r.id===id);
      if(item)push({kind:'appointment',item});
    }}/>;
  if(route.kind==='payment'){
    if(!visits.gateway||!props.signedIn)return <Screen><Band top bottom grow>
      <Notice message="Paiement indisponible."/><Button label="Retour" onPress={back}/>
    </Band></Screen>;
    return <PaymentFlow visible={props.visible} history={visits.history} item={route.item} gateway={visits.gateway} agenda={visits.agenda} back={back} busy={props.busy}/>;
  }
  if(route.kind==='appointment'){
    const item=data?.appointment;
    if(!item)return <Screen><Band top bottom grow>
      <TopBar onBack={back}/>
      {loading?<AmaniText>Vérification du rendez-vous…</AmaniText>:
        <Notice message={error??'Rendez-vous indisponible.'} action={{label:'Réessayer',onPress:onRetry}}/>}
    </Band></Screen>;
    const enabled=props.signedIn&&!!visits.gateway&&!!paymentQuote(item);
    return <AppointmentScreen consultation={item} onBack={back} onHelp={help} busy={sending}
      onCancel={props.signedIn&&canChangeVisit(item)?()=>void changeVisit(item):undefined}
      onReschedule={props.signedIn&&canMoveVisit(item)?()=>{if(request.current())push({kind:'move',item});}:undefined}
      onPay={!sending&&enabled?()=>{if(request.current())push({kind:'payment',item});}:undefined}
      onJoin={!sending&&canJoin(item)?()=>{if(request.current()&&canJoin(item))props.join(item);}:undefined}
    error={item.paymentRequired&&!enabled?'Paiement indisponible dans cette version de test.':null}/>;
  }
  if(route.kind==='move'){
    const item=route.item;
    if(!canMoveVisit(item))return <Screen><Band top bottom grow><Button label="Retour" onPress={back}/></Band></Screen>;
    return <SlotScreen professionalName={item.professionalName||'votre spécialiste'} photoUrl={item.photoUrl} price={item.price}
      currency={item.currency} rescheduleMode={item.mode} slots={data?.slots??[]} loading={loading}
      loadError={error} onRetry={onRetry} error={reason} submitting={sending} onBack={back}
      onSubmit={({slot})=>{
        const picked=data?.slots?.find(s=>s.id===slot.id);
        if(!picked||savingVisit.current)return;
        const from=item.date?moment(item.date)+'\n→ ':'';
        Alert.alert('Déplacer ce rendez-vous ?',from+moment(picked.start)+
          '\nLe créneau précédent sera libéré. Le nouvel horaire devra être confirmé par le spécialiste.',[
          {text:'Ne rien changer',style:'cancel'},
          {text:'Déplacer',onPress:()=>void changeVisit(item,picked)}
        ]);
      }}/>;
  }
  if(route.kind==='slots'){
    if(reason==='check-agenda')return <Screen><Band top bottom grow style={{gap:spacing.lg}}>
      <TopBar onBack={back}/>
      <AmaniText variant="heading">Votre demande est-elle arrivée ?</AmaniText>
      <AmaniText>Nous n’avons pas reçu de confirmation fiable. Vérifiez votre agenda avant de demander un autre créneau.</AmaniText>
      <Button label="Vérifier mon agenda" onPress={()=>push({kind:'agenda'})}/>
    </Band></Screen>;
    async function submit(id:number,mode:ConsultationMode){
      const slot=data?.slots?.find(s=>s.id===id);
      if(!slot||sending||!request.current())return;
      props.busy(true);setSending(true);setReason(null);
      try{
        const saved=await visits.book(slot,mode);
        props.finish(saved.confirmed);
      }catch(e){
        const code=e instanceof Error?e.message:'';
        if(code==='slot-conflict')onRetry();
        setReason(code==='slot-conflict'||code==='booking-forbidden'||code==='booking-failed'?code:'check-agenda');
      }finally{props.busy(false);setSending(false);}
    }
    return <SlotScreen professionalName={route.person.name} photoUrl={route.person.photoUrl} price={route.person.price} currency={route.person.currency}
      slots={data?.slots??[]} loading={loading} loadError={error} onRetry={onRetry} error={reason}
      submitting={sending} onBack={back} onSubmit={({slot,mode})=>Alert.alert('Demande de test',
        'Cette action envoie une demande au serveur de test. Aucun paiement ne sera déclenché.',
        [{text:'Annuler',style:'cancel'},{text:'Envoyer',onPress:()=>void submit(slot.id,mode)}])}/>;
  }
  if(route.kind!=='requested')return null;
  return <Screen><Band color="rose" top bottom grow style={{gap:spacing.lg}}>
    <TopBar onBack={()=>tab('today')}/>
    <AmaniText variant="title">{route.confirmed?'Rendez-vous confirmé':'Demande envoyée'}</AmaniText>
    {!route.confirmed&&<AmaniText>Vous pourrez suivre la réponse dans votre agenda.</AmaniText>}
    <Notice message="Version de test. Aucun paiement effectué."/>
    <Button label="Voir mon agenda" onPress={()=>push({kind:'agenda'})}/>
    <Button label="Retour à aujourd’hui" variant="outline" onPress={()=>tab('today')}/>
  </Band></Screen>;
}
