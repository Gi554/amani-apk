import {createDashboard, PatientDashboard} from './PatientDashboard';
import { useEffect, useRef, useState } from 'react';
import { Modal } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { spacing, useAmaniFonts } from '../theme';
import { OnboardingFlow } from './OnboardingFlow';
import { AmaniText, Band, Button, ListRow, Notice, Screen, TopBar } from '../components';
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
  write('post'),write('patch')
);

type Route = { kind: 'profile'; slug: string } | { kind: 'login' | 'help' | 'home' | 'account' };
type Navigate = (route: Route) => void;

export function PatientEntry() {
  const { loaded, error } = useAmaniFonts();
  const [stack, setStack] = useState<Route[]>([]);
  const top = stack.at(-1);
  const push: Navigate = route => setStack(entries => [...entries, route]);
  const close = () => setStack(entries => entries.slice(0, -1));
  const [returned,setReturned]=useState(false);
  const [canResume, setCanResume] = useState(false);
  useEffect(() => {
    let live = true;
    vault.read().then(tokens => { if (live) setCanResume(!!tokens); }).catch(() => {});
    return () => { live = false; };
  }, []);
  const login = () => push({ kind: canResume ? 'account' : 'login' });
  const home = () => push({ kind: 'home' });
  if (!loaded && !error) return null;
  if (top?.kind === 'login') return <AuthFlow api={api} onExit={()=>{setReturned(true);close();}} onVerified={async tokens=>{
    await session.login(tokens);
    setCanResume(true);
    setStack([]);
  }}/>;
  return <>
    {canResume?<PatientDashboard data={dashboard} profile={profile}
      onAccount={()=>push({kind:'account'})} onTalk={home} onHelp={()=>push({kind:'help'})}/>:
    <OnboardingFlow skipOpening={returned || canResume} loadProfessionals={load} onOpen={slug => push({kind:'profile', slug})}
      onLogin={login} onHelp={() => push({kind:'help'})} onContinue={home} onSkip={home} />}
    <Modal visible={!!top} onRequestClose={close} animationType="slide">
      {top && <SafeAreaProvider>
        <Screen key={top.kind}>
          <Band top color="sky"><TopBar onBack={close} caption="Amani · Test" /></Band>
          <Band grow bottom style={{gap:spacing.md}}>
            {top.kind === 'help' && <Notice message="Cette version de test ne déclenche aucune alerte. En cas de danger immédiat, contactez les services d’urgence locaux." />}
            {top.kind === 'profile' && <Detail slug={top.slug} login={login} />}
            {top.kind === 'home' && <Directory open={slug => push({kind:'profile',slug})} login={login} />}
            {top.kind === 'account' && <Account signedOut={() => {
              setCanResume(false);
              setStack([]);
            }} />}
          </Band>
        </Screen>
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

function Directory({open,login}:{open:(slug:string)=>void;login:()=>void}) {
  const {data,status} = useLoad(directory.list);
  return <>
    <AmaniText variant="title">Annuaire</AmaniText>
    <Button label="Mon espace" onPress={login} />
    {status}
    {data?.length===0 && <AmaniText>Aucun profil disponible pour le moment.</AmaniText>}
    {data?.map(row=><ListRow key={row.slug} title={row.name} subtitle={row.specialty} onPress={()=>open(row.slug)} />)}
  </>;
}

function Detail({slug,login}:{slug:string;login:()=>void}) {
  const {data:p,status} = useLoad(signal=>directory.detail(slug,signal));
  if (!p) return status;
  return <>
    <AmaniText variant="title">{p.name}</AmaniText>
    <AmaniText variant="heading">{p.specialty}</AmaniText>
    <AmaniText>{p.languages.join(' · ')}</AmaniText>
    <AmaniText>{p.bio}</AmaniText>
    {p.price && p.currency && <AmaniText variant="bodyStrong">{p.price} {p.currency}</AmaniText>}
    <Button label="Mon espace" onPress={login} />
  </>;
}

function Account({signedOut}:{signedOut:()=>void}) {
  const {data,status} = useLoad(profile);
  const [failed,setFailed] = useState(false);
  return <>
    <AmaniText variant="title">Mon espace</AmaniText>
    {status}
    {data && <AmaniText variant="heading">{data.displayName}</AmaniText>}
    {failed && <Notice message="Impossible de supprimer la session de cet appareil. Réessayez." />}
    <Button label="Se déconnecter" variant="outline" onPress={async()=>{
      try { await session.logout(); signedOut(); } catch { setFailed(true); }
    }} />
  </>;
}
