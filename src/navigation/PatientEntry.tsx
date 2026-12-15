import { useEffect, useRef, useState } from 'react';
import { Modal } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { spacing, useAmaniFonts } from '../theme';
import { OnboardingFlow } from './OnboardingFlow';
import { AmaniText, Band, Button, ListRow, Notice, Screen, TextField, TextLink, TopBar } from '../components';
import { createOnboardingDirectory } from '../adapters/onboardingDirectory';
import { createDirectory } from '../services/directory';
import { createPatientLogin, PatientLoginError, type OtpChallenge } from '../services/patientLogin';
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
const auth = createPatientLogin(api.post);

type Route = { kind: 'profile'; slug: string } | { kind: 'login' | 'help' | 'home' | 'account' };
type Navigate = (route: Route) => void;

export function PatientEntry() {
  const { loaded, error } = useAmaniFonts();
  const [stack, setStack] = useState<Route[]>([]);
  const top = stack.at(-1);
  const push: Navigate = route => setStack(entries => [...entries, route]);
  const close = () => setStack(entries => entries.slice(0, -1));
  const [canResume, setCanResume] = useState(false);
  useEffect(() => {
    let live = true;
    vault.read().then(tokens => { if (live) setCanResume(!!tokens); }).catch(() => {});
    return () => { live = false; };
  }, []);
  const login = () => push({ kind: canResume ? 'account' : 'login' });
  const home = () => push({ kind: 'home' });
  if (!loaded && !error) return null;
  return <>
    <OnboardingFlow loadProfessionals={load} onOpen={slug => push({kind:'profile', slug})}
      onLogin={login} onHelp={() => push({kind:'help'})} onContinue={home} onSkip={home} />
    <Modal visible={!!top} onRequestClose={close} animationType="slide">
      {top && <SafeAreaProvider>
        <Screen key={top.kind}>
          <Band top color="sky"><TopBar onBack={close} caption="Amani · Test" /></Band>
          <Band grow bottom style={{gap:spacing.md}}>
            {top.kind === 'help' && <Notice message="Cette version de test ne déclenche aucune alerte. En cas de danger immédiat, contactez les services d’urgence locaux." />}
            {top.kind === 'profile' && <Detail slug={top.slug} login={login} />}
            {top.kind === 'home' && <Directory open={slug => push({kind:'profile',slug})} login={login} />}
            {top.kind === 'login' && <Login done={() => {
              setCanResume(true);
              setStack([{kind:'account'}]);
            }} />}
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

function Login({done}:{done:()=>void}) {
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [code,setCode] = useState('');
  const [challenge,setChallenge] = useState<OtpChallenge|null>(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const pending = useRef<AbortController|null>(null);
  useEffect(()=>()=>pending.current?.abort(),[]);
  async function submit() {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError('');
    try {
      if (!challenge) {
        const data = await auth.start(email,password,controller.signal);
        if (controller.signal.aborted) return;
        setPassword('');
        setChallenge(data);
      } else {
        const tokens = await auth.verify(challenge,code,controller.signal);
        if (controller.signal.aborted) return;
        await session.login(tokens);
        if (!controller.signal.aborted) done();
        else await session.logout();
      }
    } catch (e) {
      if (controller.signal.aborted) return;
      const reason = e instanceof PatientLoginError ? e.reason : '';
      setError(reason==='rate-limited' ? 'Trop de tentatives. Réessayez plus tard.' :
        reason==='invalid-code' ? 'Code incorrect ou expiré.' :
        'Vérifiez vos informations et votre connexion.');
    } finally {
      pending.current = null;
      setBusy(false);
    }
  }
  return <>
    <AmaniText variant="title">{challenge?'Votre code':'Connexion'}</AmaniText>
    <Notice message={challenge?'Saisissez le code reçu par e-mail.':'Comptes de test uniquement. Un code sera envoyé à votre adresse e-mail.'} />
    {challenge ? <TextField label="Code à six chiffres" value={code} keyboardType="number-pad" maxLength={6}
      look="code" disabled={busy} onChangeText={setCode} /> : <>
      <TextField label="E-mail" autoCapitalize="none" keyboardType="email-address" value={email}
        autoCorrect={false} disabled={busy} onChangeText={setEmail} />
      <TextField label="Mot de passe" value={password} password disabled={busy} onChangeText={setPassword} />
    </>}
    {!!error && <Notice message={error} />}
    <Button label={challenge?'Vérifier':'Recevoir mon code'} onPress={submit} loading={busy}
      disabled={challenge ? code.length!==6 : !email.trim()||!password} />
    {challenge && <TextLink label="Reprendre la connexion" disabled={busy} onPress={()=>{
      setCode('');setError('');setChallenge(null);
    }} />}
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
