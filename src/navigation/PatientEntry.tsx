import {useReadWindow} from './useReadWindow';
import {onWindowEnd} from '../services/whileActive';
import {usePrivateExport} from './usePrivateExport';
import {usePush} from './usePush';
import type {PushRegistry} from '../services/pushRegistration';
import {createCallEvents} from '../services/liveChat';
import {createResumeTab} from '../services/resumeTab';
import {draftVault} from './draftVault';
import {SupportFlow,forgetSupport,type SupportAccess} from './SupportFlow';
import {languages,languageOf,translation} from '../services/languages';
import {LanguageSettingsScreen} from '../screens/account';
import {VoiceBlocked} from './useChatVoice';
import {AfterCallScreen} from '../screens/call';
import {PageEditorScreen,type PageValues} from '../screens/journal';
import {createAccountData} from '../services/accountData';
import {PersonalData} from './PersonalData';
import {HelpScreen,GroundingScreen} from '../screens/help';
import {BreathingScreen} from '../screens/breathe';
import {saveReceipt} from './saveReceipt';
import {PaymentsScreen,ReceiptScreen,hasReceipt} from '../screens/account';
import {View} from 'react-native';
import {claimName,createPaymentClaim} from '../services/paymentClaim';
import {ClaimScreen} from '../screens/account';
import {createPaymentHistory} from '../services/paymentHistory';
import type {Preferences} from '../services/devicePreferences';
import {AccountScreen,PrivacyScreen} from '../screens/account';
import {useCallback,useSyncExternalStore} from 'react';
import {Room,useIncoming,type Session} from './Room';
import {acceptsCalls,afterRoom} from '../services/callRouting';
import {createCallCancel} from '../services/callCancel';
import {createCalls} from '../services/calls';
import type {Ring} from '../services/nativePeer';
import {Alert,Linking} from 'react-native';
import {publicContacts,publicDialer} from '../services/publicHelp';

function confirmMedicalHelp(number:string){
  const dial=publicDialer(number,uri=>Linking.openURL(uri),()=>Alert.alert(
    'Téléphone indisponible','Au Bénin, composez le 112 sur un autre téléphone ou demandez à quelqu’un de le faire.'
  ));
  if(dial)Alert.alert('Êtes-vous au Bénin ?',
    'Au Bénin, le 112 joint le SAMU. Dans un autre pays, appelez les secours locaux.',[
      {text:'Annuler',style:'cancel'},
      {text:'Oui, ouvrir le téléphone',onPress:dial},
    ]);
}
import {createIdentity} from '../services/identity';
import {AvatarScreen,IdentityScreen,type IdentityValues} from '../screens/account';
import {NotificationCenter} from './NotificationCenter';
import {createNotifications} from '../services/notifications';
import {createPreferences} from '../services/notificationPreferences';
import {VisitFlow, createVisits, type Visit} from './VisitFlow';
import {createDashboard, PatientDashboard} from './PatientDashboard';
import { useEffect, useRef, useState } from 'react';
import {PrivateWindow} from '../components/PrivateWindow';
import {protectWindow} from '../services/deviceLock';
import { Modal } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { spacing, useAmaniFonts } from '../theme';
import {entryPage,guestDestination,guestMemory,type GuestPage} from '../services/guestEntry';
import {GuestHome} from './GuestHome';
import { OnboardingFlow } from './OnboardingFlow';
import {avatarId,AvatarProvider,defaultAvatar,readAvatar,useAvatar,type AvatarChoice} from '../components';
import { AmaniText, Band, Button, type TabKey, Notice, Screen, TopBar } from '../components';
import { createOnboardingDirectory } from '../adapters/onboardingDirectory';
import { createDirectory } from '../services/directory';
import { AuthFlow } from './AuthFlow';
import { createPatientSession } from '../services/patientSession';
import { createSessionVault } from '../services/sessionVault';
import { createPatientProfile } from '../services/patientProfile';
import { createApi } from '../api/http';
import appConfig from '../../app.json';
import {previewMobileMoney} from '../services/mobileMoney';
import * as SecureStore from 'expo-secure-store';

import deployment from '../../deployment.cjs';
const origin = deployment.apiOrigin;
const api = createApi(origin);
const directory = createDirectory(api.get);
const load = createOnboardingDirectory(directory, origin);
const vault = createSessionVault(SecureStore, deployment.storage);
const session = createPatientSession(vault, api.post, ()=>Alert.alert(
  'Effacement local impossible','Avant de rouvrir Amani, effacez les données de l’application dans les paramètres Android.'
));
const guest=guestMemory(SecureStore,deployment.storage);
const resumeTab=createResumeTab(SecureStore,deployment.storage);
export function resetNavigation(){void resumeTab.reset();}
session.subscribe(()=>{void draftVault.reset();resetNavigation();});
const profile = createPatientProfile(api.get, session.read);


function write(method:'post'|'patch'){
  return (path:string,body:unknown)=>session.write(token=>api[method](path,body,{token}));
}
const gateway=previewMobileMoney(origin,appConfig.expo.android.package,write('post'),
  process.env.EXPO_PUBLIC_AMANI_FEEXPAY_PREVIEW);
const dashboard=createDashboard(
  (path,signal)=>session.read(token=>api.get(path,{signal,token})),
  write('post'),write('patch'),origin,
  path=>session.write(token=>api.delete(path,{token})),gateway
);

const visits=createVisits(directory,dashboard.consultations,
  (path,signal)=>session.read(token=>api.get(path,{signal,token})),write('post'),origin,gateway);
const readPatient=(path:string,signal?:AbortSignal)=>session.read(token=>api.get(path,{signal,token}));
const notices=createNotifications(readPatient,write('post'));
const preferences=createPreferences(readPatient,write('patch'));
const identity=createIdentity(readPatient,write('patch'));
const callEvents=createCallEvents(readPatient,origin);
const calls=createCalls(readPatient,write('post'),createCallCancel(readPatient,origin));
const history=createPaymentHistory(readPatient);
const submitClaim=createPaymentClaim(api.post);
const personalData=createAccountData(readPatient,write('post'));
type Route = {kind:'language'} | {kind:'after'} | {kind:'reflection'} | {kind:'data'} | {kind:'grounding'} | {kind:'calm'} | {kind:'payments'} | {kind:'privacy'} | {kind:'room';session:Session} | {kind:'identity'} | {kind:'avatar'} | {kind:'notifications'} | {kind:'settings'} | Visit | {kind:'login';signup?:boolean} | {kind:'help'} | {kind:'account'};
 type Navigate = (route: Route) => void;

type EntryProps={pushRegistry?:PushRegistry;support?:SupportAccess;prefs:Preferences;change:(patch:Partial<Preferences>)=>void;hidden:boolean};
export function PatientEntry(props:EntryProps){
  const boundary=useSyncExternalStore(session.subscribe,session.boundary);
  return <PatientRoutes key={boundary} {...props}/>;
}

function PatientRoutes({prefs,change,hidden,support,pushRegistry}:EntryProps) {
  const { loaded, error } = useAmaniFonts();
  const selectLanguage=(value:string)=>change({language:languageOf(value)});
  const [stack, setStack] = useState<Route[]>([]);
  const top = stack.at(-1);
  const locked=useRef(false);
  const [revision,refreshIdentity]=useState(0);
  const [avatar,setAvatar]=useState(defaultAvatar);
  // Every profile load refreshes the drawing, so it never needs a request of its own.
  const loadProfile=useCallback(async(signal?:AbortSignal)=>{
    const loaded=await profile(signal);
    if(!signal?.aborted)setAvatar(readAvatar(loaded.avatarId));
    return loaded;
  },[]);
  const [target,setTarget]=useState<{key:number;tab:TabKey;groups?:boolean;requests?:boolean}>({key:0,tab:'today'});
  function tab(value:TabKey){
    if(!canResume){
      const next=guestDestination(value);
      if(next==='account-required'){
        Alert.alert('Votre carnet personnel','Connectez-vous pour écrire et retrouver vos pages sur votre compte.',[
          {text:'Annuler',style:'cancel'},{text:'Se connecter',onPress:login},
          {text:'Créer un compte',onPress:signup},
        ]);
      }else if(next==='today'){setPage('today');setStack([]);}
      else if(next==='home')setStack([{kind:'home'}]);
      else push({kind:'calm'});
      return;
    }
    setTarget(t=>({key:t.key+1,tab:value}));
    setStack([]);
  }
  const requesting=useRef(false);
  async function request(slug:string){
    if(requesting.current)return;
    requesting.current=true;
    locked.current=true;
    try{
      await dashboard.connections.request(slug);
      setTarget(t=>({key:t.key+1,tab:'talk',requests:true}));
      setStack([]);
    }catch{
      Alert.alert('Demande non confirmée','Vérifiez Mes demandes avant de réessayer.');
    }finally{requesting.current=false;locked.current=false;}
  }
  const push: Navigate = route => setStack(entries =>
    route.kind==='payment'&&entries.at(-1)?.kind==='appointment'?[...entries.slice(0,-1),route]:[...entries,route]);
  const close = () => {if(!locked.current)setStack(entries => entries.slice(0,-1));};
  const [returned,setReturned]=useState(false);
  const [page,setPage]=useState<GuestPage|'dashboard'>();
  const canResume=page==='dashboard';
  function visit(next:'questions'|'today'){
    void guest.mark();
    setPage(next);
  }
  useEffect(() => {
    let live = true;
    async function restore(){
      const available=await session.available().catch(()=>false);
      if(!live)return;
      if(available){
        const [tab]=await Promise.all([resumeTab.restore(prefs.lock),draftVault.restore()]);
        if(live){setTarget({key:0,tab});setPage(entryPage(true,false));}
        return;
      }
      const [seen]=await Promise.all([guest.read(),draftVault.reset(),resumeTab.reset()]);
      if(live)setPage(entryPage(false,seen));
    }
    void restore().catch(()=>{if(live)setPage('welcome');});
    return () => { live = false; };
  }, []);
  useEffect(()=>{if(!canResume)forgetSupport();},[canResume]);
  const pushControl=usePush(canResume?pushRegistry:undefined);
  const supportBack=useRef<()=>void>(()=>{});
  const access=canResume&&support?.verifiedContacts.length?support:undefined;
  const paymentBack=useRef<()=>void>(()=>{});
  const callBack=useRef<()=>void>(()=>{});
  const alerting=useRef(false);
  const receive=useCallback((incoming:Ring)=>{
    // The next check, ten seconds later, offers the call again.
    if(locked.current||alerting.current)return;
    setStack(old=>acceptsCalls(old)?[...old,{kind:'room',session:{incoming}}]:old);
  },[]);
  useIncoming(calls,callEvents,!hidden&&canResume&&acceptsCalls(stack),receive);
  function dismiss(){
    if(locked.current)return;
    if(top?.kind==='help'&&access){supportBack.current();return;}
    if(top?.kind==='payments'){paymentBack.current();return;}
    if(top?.kind==='room'){callBack.current();return;}
    if(top?.kind==='reflection'){
      Alert.alert('Quitter cette page ?', 'Le texte non enregistré sera perdu.',[
        {text:'Continuer à écrire',style:'cancel'},{text:'Quitter',onPress:close}
      ]);
      return;
    }
    close();
  }
  const login = () => push({ kind: canResume ? 'account' : 'login' });
  const signup=()=>push({kind:'login',signup:true});
  const home = () => push({ kind: 'home' });
  if (!page||(!loaded&&!error)) return null;
  if (top?.kind === 'login') return <AuthFlow api={api} startSignup={top.signup} onExit={()=>{setReturned(true);close();}} onVerified={async tokens=>{
    await Promise.all([draftVault.reset(),resumeTab.reset()]);
    await session.login(tokens);
    setPage('dashboard');
    setStack(old=>old.at(-2)?.kind==='profile'?old.slice(0,-1):[]);
  }}/>;
  return <AvatarProvider value={avatar}>
    {canResume?<VoiceBlocked.Provider value={!!top||hidden}><PatientDashboard onInbox={callEvents.onInbox} trackTab={resumeTab.track} deviceLock={prefs.lock} requests={!!target.requests} discreet={prefs.discreet} groups={!!target.groups} revision={revision} edit={()=>push({kind:'identity'})} key={target.key} start={target.tab} onAgenda={()=>push({kind:'agenda'})} data={dashboard} profile={loadProfile}
      onAccount={()=>push({kind:'account'})} onTalk={home} onSpecialist={slug=>push({kind:'profile',slug})} onHelp={()=>push({kind:'help'})}/></VoiceBlocked.Provider>:
    page==='today'?<GuestHome tab={tab} help={()=>push({kind:'help'})} questions={()=>visit('questions')} login={login} signup={signup}/>:
    <OnboardingFlow key={page} questionsOnly={page==='questions'} onStart={()=>visit('questions')}
      language={prefs.language} onLanguage={selectLanguage} skipOpening={returned} loadProfessionals={load}
      onOpen={slug=>{visit('today');push({kind:'profile',slug});}}
      onLogin={login} onHelp={()=>push({kind:'help'})} onContinue={()=>visit('today')} onSkip={()=>visit('today')} />}
    <Modal key={String(protectWindow(prefs))} visible={!!top} onRequestClose={hidden?()=>{}:dismiss} animationType="slide">
      {top && <PrivateWindow><SafeAreaProvider>
        {access&&stack.some(route=>route.kind==='help')&&<View style={{flex:1,display:top.kind==='help'?'flex':'none'}}>
          <SupportFlow onAcknowledged={callEvents.onAcknowledged} access={access} visible={!hidden&&top.kind==='help'} dismiss={supportBack}
            alerting={alerting} close={close} ground={()=>push({kind:'grounding'})}/>
        </View>}
        {stack.some(route=>route.kind==='payments')&&<View style={{flex:1,display:top.kind==='payments'?'flex':'none'}}>
          <Payments visible={!hidden&&top.kind==='payments'} back={close} dismiss={paymentBack} help={()=>push({kind:'help'})}/>
        </View>}
        {top.kind==='room'?<Room hidden={hidden} session={top.session} api={calls} profile={loadProfile} onBack={callBack}
          exit={connected=>{
            setStack(old=>afterRoom(old,'incoming' in top.session,connected));
            refreshIdentity(n=>n+1);
          }}/>:
        top.kind==='after'?<AfterCallScreen onWritePage={()=>push({kind:'reflection'})}
          onHome={()=>tab('today')} onFindProfessional={home}/>:
        top.kind==='reflection'?<Reflection back={close} lock={value=>{locked.current=value;}}
          saved={()=>{refreshIdentity(n=>n+1);close();}}/>:
        top.kind==='identity'?<Identity back={close} lock={value=>{locked.current=value;}}
          done={()=>{refreshIdentity(n=>n+1);setStack(old=>old.slice(0,-1));}}/>:
        top.kind==='avatar'?<Avatar back={close} lock={value=>{locked.current=value;}}
          done={chosen=>{setAvatar(chosen);refreshIdentity(n=>n+1);setStack(old=>old.slice(0,-1));}}/>:
        top.kind==='notifications'||top.kind==='settings'?<NotificationCenter visible={!hidden} onNotice={callEvents.onNotice} pushControl={pushControl} discreet={prefs.discreet} key={top.kind}
          settings={top.kind==='settings'} notices={notices} preferences={preferences} back={close}
          lock={value=>{locked.current=value;}} configure={()=>push({kind:'settings'})}
          agenda={()=>push({kind:'agenda'})} talk={()=>tab('talk')} groups={()=>{setTarget(t=>({key:t.key+1,tab:'talk',groups:true}));setStack([]);}}/>:
        top.kind==='data'?<PersonalData api={personalData} back={close} lock={value=>{locked.current=value;}}
          removed={async()=>{
            try{await session.logout();}catch{return;}
            Alert.alert('Compte supprimé');
          }}/>:
        top.kind==='payments'?null:
        top.kind==='privacy'?<PrivacyScreen onBack={close} theme={prefs.theme} onThemeChange={theme=>change({theme})}
          discreet={{value:prefs.discreet,onChange:discreet=>change({discreet})}}
          lock={{value:prefs.lock,onChange:lock=>change({lock})}}
          blockScreenshots={{value:prefs.blockScreenshots,onChange:blockScreenshots=>change({blockScreenshots})}}/>:
        top.kind==='language'?<LanguageSettingsScreen languages={languages} selected={prefs.language} onSelect={selectLanguage} onBack={close}/>:
        top.kind==='account'?<Account load={loadProfile} languageName={translation(prefs.language).label} push={push} back={close}/>:
        top.kind==='help'?access?null:<HelpScreen contacts={publicContacts} onCall={confirmMedicalHelp} onBack={close}
          onGrounding={()=>push({kind:'grounding'})}/>:
        top.kind==='grounding'?<GroundingScreen onBack={close} onHelp={close}
          onBreathe={()=>push({kind:'calm'})}/>:
        top.kind==='calm'?<BreathingScreen onDone={close}/>:
        <VisitFlow visible={!hidden} request={request} join={appointment=>push({kind:'room',session:{appointment}})} key={top.kind+'-'+stack.length} route={top} visits={visits} signedIn={canResume}
          push={push} back={close} tab={tab} login={login} help={()=>push({kind:'help'})}
          busy={value=>{locked.current=value;}}
          returnToAgenda={id=>{
            setStack(old=>old.filter(r=>(r.kind!=='appointment'&&r.kind!=='move')||r.item.id!==id));
            refreshIdentity(n=>n+1);
          }}
          finish={confirmed=>{setTarget(t=>({key:t.key+1,tab:'today'}));setStack([{kind:'requested',confirmed}]);}}/>}
      </SafeAreaProvider></PrivateWindow>}
    </Modal>
  </AvatarProvider>;
}

function useLoad<T>(fetchData:(signal:AbortSignal)=>Promise<T>) {
  const [data,setData] = useState<T|null>(null);
  const [failed,setFailed] = useState(false);
  const [attempt,setAttempt] = useState(0);
  const task = useRef(fetchData);
  task.current = fetchData;
  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    task.current(controller.signal).then(value => {
      if (!controller.signal.aborted) setData(value);
    }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [attempt]);
  const status = failed
    ? <Notice message="Chargement impossible." action={{ label:'Réessayer',onPress:()=>setAttempt(n=>n+1) }} />
    : !data ? <AmaniText>Chargement…</AmaniText> : null;
  return {data,status};
}

function Account({load,push,back,languageName}:{load:typeof profile;languageName:string;push:Navigate;back:()=>void}){
  const {data,status}=useLoad(load);
  const notifications=useLoad(notices.list);
  const logout=()=>{void session.logout().catch(()=>{});};
  if(!data)return <Screen><Band top bottom grow style={{gap:spacing.md}}>
    <TopBar onBack={back}/>{status}
    <Button label="Me déconnecter" onPress={logout}/>
  </Band></Screen>;
  return <AccountScreen onOpenLanguage={()=>push({kind:'language'})} languageName={languageName} displayName={data.displayName} usesPseudonym={data.usesPseudonym}
    unreadNotifications={notifications.data?.filter(n=>!n.read).length}
    onBack={back} onHelp={()=>push({kind:'help'})} onEditIdentity={()=>push({kind:'identity'})}
    onEditAvatar={()=>push({kind:'avatar'})}
    onOpenData={()=>push({kind:'data'})} onOpenPayments={()=>push({kind:'payments'})} onOpenNotifications={()=>push({kind:'notifications'})} onOpenPrivacy={()=>push({kind:'privacy'})}
    onLogout={logout}/>;
}

function Avatar({back,done,lock}:{back:()=>void;done:(chosen:AvatarChoice)=>void;lock:(busy:boolean)=>void}){
  const current=useAvatar();
  const [error,setError]=useState<string|null>(null);
  const [saving,setSaving]=useState(false);
  const pending=useRef(false);
  async function save(chosen:AvatarChoice){
    if(pending.current)return;
    const id=avatarId(chosen);
    if(id===avatarId(current))return back();
    pending.current=true;
    lock(true);
    setSaving(true);
    setError(null);
    try{
      await identity.saveAvatar(id);
      done(chosen);
    }catch{
      setError('Votre personnage n’est pas encore enregistré. Vérifiez votre connexion, puis réessayez.');
    }finally{
      pending.current=false;
      lock(false);
      setSaving(false);
    }
  }
  return <AvatarScreen initial={current} saving={saving} error={error} onBack={back} onSave={chosen=>void save(chosen)}/>;
}

function Identity({back,done,lock}:{back:()=>void;done:()=>void;lock:(busy:boolean)=>void}){
  const {data,status}=useLoad(identity.load);
  const [error,setError]=useState<string|null>(null);
  const [saving,setSaving]=useState(false);
  const pending=useRef(false);
  if(!data)return <Screen><Band top bottom grow><TopBar onBack={back}/>{status}</Band></Screen>;
  async function save(values:IdentityValues){
    if(!data||pending.current)return;
    pending.current=true;
    lock(true);
    setSaving(true);
    setError(null);
    try{
      await identity.save(data,values);
      done();
    }catch{
      setError('Modification non confirmée. Vérifiez votre profil avant de réessayer.');
    }finally{
      pending.current=false;
      lock(false);
      setSaving(false);
    }
  }
  return <IdentityScreen initial={data} saving={saving} error={error} onBack={back}
    onSave={values=>{
      if(data.usePseudonym&&!values.usePseudonym){
        Alert.alert('Afficher votre vrai nom ?', 'Votre nom deviendra visible dans vos conversations et vos groupes.',[
          {text:'Annuler',style:'cancel'},{text:'Afficher mon nom',onPress:()=>void save(values)}
        ]);
      }else void save(values);
    }}/>;
}

function Payments({back,dismiss,help,visible}:{visible:boolean;back:()=>void;dismiss:{current:()=>void};help:()=>void}){
  const [claim,contact]=useState<string>();
  const sending=useRef(false);
  const recorded=useRef(false);
  useEffect(()=>{recorded.current=false;},[claim]);
  const [selected,open]=useState<number>();
  const window=useReadWindow(visible&&!claim&&!selected);
  const exportFile=usePrivateExport(selected);
  const [rows,setRows]=useState<Awaited<ReturnType<typeof history>>>();
  const [failed,setFailed]=useState(false);
  const [attempt,retry]=useState(0);
  useEffect(()=>{
    if(!window||window.aborted)return;
    const c=new AbortController();
    setFailed(false);
    history(c.signal).then(items=>{if(!c.signal.aborted)setRows(items);})
      .catch(()=>{if(!c.signal.aborted)setFailed(true);});
    return onWindowEnd(window,()=>c.abort());
  },[attempt,window]);
  useEffect(()=>{
    dismiss.current=()=>{
      if(sending.current)return;
      if(claim&&recorded.current)contact(undefined);
      else if(claim)Alert.alert('Fermer la réclamation ?','Le texte non envoyé sera perdu.',[
        {text:'Continuer',style:'cancel'},{text:'Fermer',onPress:()=>contact(undefined)}
      ]);
      else if(selected)open(undefined);
      else back();
    };
    return ()=>{dismiss.current=()=>{};};
  },[back,dismiss,claim,selected]);
  if(claim&&rows?.some(row=>row.reference===claim))return <ClaimScreen reference={claim} senderName={claimName}
    onBack={()=>contact(undefined)} onHelp={help} onSend={async values=>{
      if(sending.current)return 'failed';
      sending.current=true;
      try{
        const result=await submitClaim(claim,values);
        recorded.current=result!=='failed';
        return result;
      }
      finally{sending.current=false;}
    }}/>;
  const payment=rows?.find(row=>row.id===selected&&hasReceipt(row));
  if(payment)return <ReceiptScreen payment={payment} onReportProblem={contact}
    onBack={()=>open(undefined)} onExport={receipt=>saveReceipt(receipt,exportFile)}/>;
  return <PaymentsScreen onOpenReceipt={open} payments={rows??[]} loading={!rows&&!failed} onContact={contact} onBack={back}
    error={failed?'Historique indisponible.':null} onRetry={()=>retry(n=>n+1)}/>;
}

function Reflection({back,saved,lock}:{back:()=>void;saved:()=>void;lock:(busy:boolean)=>void}){
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState<string|null>(null);
  const pending=useRef(false);
  async function save(values:PageValues){
    if(pending.current)return;
    pending.current=true;
    lock(true);
    setSaving(true);
    setError(null);
    let confirmed=false;
    try{
      await dashboard.pages.save(values);
      confirmed=true;
    }catch{setError('Enregistrement non confirmé. Vérifiez votre carnet avant de réessayer.');}
    finally{pending.current=false;setSaving(false);lock(false);}
    if(confirmed)saved();
  }
  return <PageEditorScreen onBack={back} onSave={save} saving={saving} error={error}/>;
}
