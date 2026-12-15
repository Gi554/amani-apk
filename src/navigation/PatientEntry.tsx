import {SupportFlow,type SupportAccess} from './SupportFlow';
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
import {useCallback} from 'react';
import {Room,useIncoming,type Session} from './Room';
import {createCalls} from '../services/calls';
import type {Ring} from '../services/nativePeer';
import {Alert} from 'react-native';
import {createIdentity} from '../services/identity';
import {IdentityScreen,type IdentityValues} from '../screens/account';
import {NotificationCenter} from './NotificationCenter';
import {createNotifications} from '../services/notifications';
import {createPreferences} from '../services/notificationPreferences';
import {VisitFlow, createVisits, type Visit} from './VisitFlow';
import {createDashboard, PatientDashboard} from './PatientDashboard';
import { useEffect, useRef, useState } from 'react';
import { Modal } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { spacing, useAmaniFonts } from '../theme';
import { OnboardingFlow } from './OnboardingFlow';
import { AmaniText, Band, Button, type TabKey, Notice, Screen, TopBar } from '../components';
import { createOnboardingDirectory } from '../adapters/onboardingDirectory';
import { createDirectory } from '../services/directory';
import { AuthFlow } from './AuthFlow';
import { createPatientSession } from '../services/patientSession';
import { createSessionVault } from '../services/sessionVault';
import { createPatientProfile } from '../services/patientProfile';
import { createApi } from '../api/http';
import * as SecureStore from 'expo-secure-store';

const origin = 'https://api-test.amanibj.com';
const api = createApi(origin);
const directory = createDirectory(api.get);
const load = createOnboardingDirectory(directory, origin);
const vault = createSessionVault(SecureStore, 'test');
const session = createPatientSession(vault, api.post);
const profile = createPatientProfile(api.get, session.read);


function write(method:'post'|'patch'){
  return async(path:string,body:unknown)=>{
    const tokens=await vault.read();
    if(!tokens) throw Error('session-ended');
    return api[method](path,body,{token:tokens.access});
  };
}
const dashboard=createDashboard(
  (path,signal)=>session.read(token=>api.get(path,{signal,token})),
  write('post'),write('patch'),origin
);

const visits=createVisits(directory,dashboard.consultations,
  (path,signal)=>session.read(token=>api.get(path,{signal,token})),write('post'),origin);
const readPatient=(path:string,signal?:AbortSignal)=>session.read(token=>api.get(path,{signal,token}));
const notices=createNotifications(readPatient,write('post'));
const preferences=createPreferences(readPatient,write('patch'));
const identity=createIdentity(readPatient,write('patch'));
const calls=createCalls(readPatient,write('post'));
const history=createPaymentHistory(readPatient);
const submitClaim=createPaymentClaim(api.post);
const personalData=createAccountData(readPatient,write('post'));
type Route = {kind:'language'} | {kind:'after'} | {kind:'reflection'} | {kind:'data'} | {kind:'grounding'} | {kind:'calm'} | {kind:'payments'} | {kind:'privacy'} | {kind:'room';session:Session} | {kind:'identity'} | {kind:'notifications'} | {kind:'settings'} | Visit | {kind:'login'} | {kind:'help'} | {kind:'account'};
 type Navigate = (route: Route) => void;

export function PatientEntry({prefs,change,hidden,support}:{support?:SupportAccess;prefs:Preferences;change:(patch:Partial<Preferences>)=>void;hidden:boolean}) {
  const { loaded, error } = useAmaniFonts();
  const selectLanguage=(value:string)=>change({language:languageOf(value)});
  const [stack, setStack] = useState<Route[]>([]);
  const top = stack.at(-1);
  const locked=useRef(false);
  const [revision,refreshIdentity]=useState(0);
  const [target,setTarget]=useState<{key:number;tab:TabKey;groups?:boolean;requests?:boolean}>({key:0,tab:'today'});
  function tab(value:TabKey){
    if(!canResume && value==='talk'){setStack([{kind:'home'}]);return;}
    if(!canResume && value==='journal'){login();return;}
    if(!canResume && value==='breathe'){login();return;}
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
  const [canResume, setCanResume] = useState(false);
  useEffect(() => {
    let live = true;
    vault.read().then(tokens => { if (live) setCanResume(!!tokens); }).catch(() => {});
    return () => { live = false; };
  }, []);
  const supportBack=useRef<()=>void>(()=>{});
  const access=canResume&&support?.verifiedContacts.length?support:undefined;
  const paymentBack=useRef<()=>void>(()=>{});
  const callBack=useRef<()=>void>(()=>{});
  const receive=useCallback((incoming:Ring)=>{
    setStack(old=>old.length?old:[{kind:'room',session:{incoming}}]);
  },[]);
  useIncoming(calls,!hidden&&canResume&&!top,receive);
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
  const home = () => push({ kind: 'home' });
  if (!loaded && !error) return null;
  if (top?.kind === 'login') return <AuthFlow api={api} onExit={()=>{setReturned(true);close();}} onVerified={async tokens=>{
    await session.login(tokens);
    setCanResume(true);
    setStack(old=>old.at(-2)?.kind==='profile'?old.slice(0,-1):[]);
  }}/>;
  return <>
    {canResume?<VoiceBlocked.Provider value={!!top||hidden}><PatientDashboard requests={!!target.requests} discreet={prefs.discreet} groups={!!target.groups} revision={revision} edit={()=>push({kind:'identity'})} key={target.key} start={target.tab} onAgenda={()=>push({kind:'agenda'})} data={dashboard} profile={profile}
      onAccount={()=>push({kind:'account'})} onTalk={home} onHelp={()=>push({kind:'help'})}/></VoiceBlocked.Provider>:
    <OnboardingFlow language={prefs.language} onLanguage={selectLanguage} skipOpening={returned || canResume} loadProfessionals={load} onOpen={slug => push({kind:'profile', slug})}
      onLogin={login} onHelp={() => push({kind:'help'})} onContinue={home} onSkip={home} />}
    <Modal key={String(prefs.blockScreenshots)} visible={!!top} onRequestClose={dismiss} animationType="slide">
      {top && <SafeAreaProvider>
        {access&&stack.some(route=>route.kind==='help')&&<View style={{flex:1,display:top.kind==='help'?'flex':'none'}}>
          <SupportFlow access={access} visible={!hidden&&top.kind==='help'} dismiss={supportBack}
            close={close} ground={()=>push({kind:'grounding'})}/>
        </View>}
        {stack.some(route=>route.kind==='payments')&&<View style={{flex:1,display:top.kind==='payments'?'flex':'none'}}>
          <Payments back={close} dismiss={paymentBack} help={()=>push({kind:'help'})}/>
        </View>}
        {top.kind==='room'?<Room session={top.session} api={calls} profile={profile} onBack={callBack}
          exit={connected=>{
            setStack(old=>connected?[{kind:'after'}]:old.length>1?[{kind:'agenda'}]:[]);
            refreshIdentity(n=>n+1);
          }}/>:
        top.kind==='after'?<AfterCallScreen onWritePage={()=>push({kind:'reflection'})}
          onHome={()=>tab('today')} onFindProfessional={home}/>:
        top.kind==='reflection'?<Reflection back={close} lock={value=>{locked.current=value;}}
          saved={()=>{refreshIdentity(n=>n+1);close();}}/>:
        top.kind==='identity'?<Identity back={close} lock={value=>{locked.current=value;}}
          done={()=>{refreshIdentity(n=>n+1);setStack(old=>old.slice(0,-1));}}/>:
        top.kind==='notifications'||top.kind==='settings'?<NotificationCenter discreet={prefs.discreet} key={top.kind}
          settings={top.kind==='settings'} notices={notices} preferences={preferences} back={close}
          lock={value=>{locked.current=value;}} configure={()=>push({kind:'settings'})}
          agenda={()=>push({kind:'agenda'})} talk={()=>tab('talk')} groups={()=>{setTarget(t=>({key:t.key+1,tab:'talk',groups:true}));setStack([]);}}/>:
        top.kind==='data'?<PersonalData api={personalData} back={close} lock={value=>{locked.current=value;}}
          removed={async()=>{
            let cleared=true;
            try{await session.logout();}catch{cleared=false;}
            setCanResume(false);
            setStack([]);
            Alert.alert('Compte supprimé',cleared?'Vous êtes déconnecté.':'La session locale n’a pas pu être effacée. Effacez les données locales de l’application.');
          }}/>:
        top.kind==='payments'?null:
        top.kind==='privacy'?<PrivacyScreen onBack={close} theme={prefs.theme} onThemeChange={theme=>change({theme})}
          discreet={{value:prefs.discreet,onChange:discreet=>change({discreet})}}
          lock={{value:prefs.lock,onChange:lock=>change({lock})}}
          blockScreenshots={{value:prefs.blockScreenshots,onChange:blockScreenshots=>change({blockScreenshots})}}/>:
        top.kind==='language'?<LanguageSettingsScreen languages={languages} selected={prefs.language} onSelect={selectLanguage} onBack={close}/>:
        top.kind==='account'?<Account languageName={translation(prefs.language).label} push={push} back={close} signedOut={()=>{
          setCanResume(false);
          setStack([]);
        }}/>:
        top.kind==='help'?access?null:<HelpScreen contacts={[]} onCall={()=>{}} onBack={close}
          onGrounding={()=>push({kind:'grounding'})}/>:
        top.kind==='grounding'?<GroundingScreen onBack={close} onHelp={close}
          onBreathe={()=>push({kind:'calm'})}/>:
        top.kind==='calm'?<BreathingScreen onDone={close}/>:
        <VisitFlow request={request} join={appointment=>push({kind:'room',session:{appointment}})} key={top.kind+'-'+stack.length} route={top} visits={visits} signedIn={canResume}
          push={push} back={close} tab={tab} login={login} help={()=>push({kind:'help'})}
          busy={value=>{locked.current=value;}}
          finish={confirmed=>{setTarget(t=>({key:t.key+1,tab:'today'}));setStack([{kind:'requested',confirmed}]);}}/>}
      </SafeAreaProvider>}
    </Modal>
  </>;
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

function Account({signedOut,push,back,languageName}:{languageName:string;push:Navigate;back:()=>void;signedOut:()=>void}){
  const {data,status}=useLoad(profile);
  const notifications=useLoad(notices.list);
  const [busy,setBusy]=useState(false);
  const [failed,setFailed]=useState(false);
  async function logout(){
    if(busy)return;
    setBusy(true);
    try{await session.logout();signedOut();}
    catch{setFailed(true);setBusy(false);}
  }
  if(!data)return <Screen><Band top bottom grow style={{gap:spacing.md}}>
    <TopBar onBack={back}/>{status}
    <Button label="Me déconnecter" onPress={logout} loading={busy}/>
    {failed&&<Notice message="Déconnexion impossible."/>}
  </Band></Screen>;
  return <AccountScreen onOpenLanguage={()=>push({kind:'language'})} languageName={languageName} displayName={data.displayName} usesPseudonym={data.usesPseudonym}
    unreadNotifications={notifications.data?.filter(n=>!n.read).length}
    onBack={back} onHelp={()=>push({kind:'help'})} onEditIdentity={()=>push({kind:'identity'})}
    onOpenData={()=>push({kind:'data'})} onOpenPayments={()=>push({kind:'payments'})} onOpenNotifications={()=>push({kind:'notifications'})} onOpenPrivacy={()=>push({kind:'privacy'})}
    onLogout={logout} busy={busy} error={failed?'Déconnexion impossible. Réessayez.':null}/>;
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

function Payments({back,dismiss,help}:{back:()=>void;dismiss:{current:()=>void};help:()=>void}){
  const [claim,contact]=useState<string>();
  const sending=useRef(false);
  const recorded=useRef(false);
  useEffect(()=>{recorded.current=false;},[claim]);
  const [selected,open]=useState<number>();
  const active=useRef(false);
  useEffect(()=>{active.current=true;return ()=>{active.current=false;};},[]);
  const [rows,setRows]=useState<Awaited<ReturnType<typeof history>>>();
  const [failed,setFailed]=useState(false);
  const [attempt,retry]=useState(0);
  useEffect(()=>{
    const c=new AbortController();
    setFailed(false);
    history(c.signal).then(items=>{if(!c.signal.aborted)setRows(items);})
      .catch(()=>{if(!c.signal.aborted)setFailed(true);});
    return ()=>c.abort();
  },[attempt]);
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
    onBack={()=>open(undefined)} onExport={receipt=>saveReceipt(receipt,()=>active.current)}/>;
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
