import {useEffect, useRef, useState} from 'react';
import {Alert, BackHandler, Linking} from 'react-native';
import {LoginScreen, type LoginErrorReason} from '../screens/login';
import {SignupScreen, type SignupErrorReason} from '../screens/signup';
import {VerificationScreen, type VerificationErrorReason} from '../screens/verification';
import {ForgotPasswordScreen, NewPasswordScreen, PasswordChangedScreen, type PasswordErrorReason} from '../screens/password';
import {AmaniText, Band, Button, Screen} from '../components';
import {spacing} from '../theme';
import type {OtpChallenge, PatientTokens} from '../services/patientLogin';
import {createPatientLogin} from '../services/patientLogin';
import {createPatientSignup} from '../services/patientSignup';
import {createPasswordRecovery} from '../services/passwordRecovery';
import type {createApi} from '../api/http';

type Step = 'login'|'signup'|'code'|'forgot'|'reset'|'changed'|'recovery';
type Props = {
  startSignup?:boolean;
  api:ReturnType<typeof createApi>;
  onExit:()=>void;
  onVerified:(tokens:PatientTokens)=>Promise<void>;
};

export function AuthFlow({api,onExit,onVerified,startSignup}:Props) {
  const [step,setStep]=useState<Step>(startSignup?'signup':'login');
  const [email,setEmail]=useState('');
  const [pending,setPending]=useState<OtpChallenge|null>(null);
  const [resends,setResends]=useState(0);
  const [key,setKey]=useState('');
  const [error,setError]=useState<string|null>(null);
  const [busy,setBusy]=useState(false);
  const active=useRef<AbortController|null>(null);
  const login=createPatientLogin(api.post);
  const signup=createPatientSignup(api.post);
  const recovery=createPasswordRecovery(api.post);
  function go(next:Step) {
    setError(null);
    setStep(next);
  }
  function back(){
    if(active.current) return;
    if(step==='login'||(startSignup&&step==='signup')) return onExit();
    setKey('');
    setPending(null);
    go(step==='reset'?'forgot':'login');
  }
  useEffect(()=>()=>active.current?.abort(),[]);
  useEffect(()=>{
    if(step==='signup') return;
    const sub=BackHandler.addEventListener('hardwareBackPress',()=>{back();return true;});
    return ()=>sub.remove();
  });
  async function run(task:(signal:AbortSignal)=>Promise<void>){
    if(active.current) return;
    const controller=new AbortController();
    active.current=controller;
    setError(null);
    setBusy(true);
    try {await task(controller.signal);}
    catch(e){
      const reason=e instanceof Error?e.message:'unavailable';
      setError(/^[a-z-]+$/.test(reason)?reason:'unavailable');
    } finally {
      active.current=null;
      setBusy(false);
    }
  }
  function open(path:'cgu'|'confidentialite'){
    void Linking.openURL('https://amani-test.amanibj.com/'+path).catch(()=>{
      Alert.alert('Lien indisponible','Impossible d’ouvrir ce document. Réessayez avant de vous inscrire.');
    });
  }
  if(step==='signup') return <SignupScreen onExit={back} onOpenTerms={()=>open('cgu')}
    onOpenPrivacy={()=>open('confidentialite')} submitting={busy} error={error as SignupErrorReason|null}
    onSubmit={values=>run(async()=>{
      const result=await signup({...values,confirmation:values.password});
      setPending(result.challenge);
      setEmail(result.challenge.email);
      setKey(result.recoveryCode??'');
      go(result.recoveryCode?'recovery':'code');
    })}/>;
  if(step==='recovery') return <Screen><Band color="sky" top grow bottom style={{gap:spacing.lg}}>
    <AmaniText variant="title">Votre code de récupération</AmaniText>
    <AmaniText>Conservez ce code en lieu sûr. Il ne sera plus affiché après cette étape.</AmaniText>
    <AmaniText variant="heading" selectable>{key}</AmaniText>
    <Button label="Passer au code reçu par e-mail" onPress={()=>{setKey('');go('code');}}/>
  </Band></Screen>;
  if(step==='code' && pending) return <VerificationScreen key={resends} email={pending.email} purpose={pending.purpose}
    onResend={pending.purpose==='ACCOUNT_VERIFICATION'?()=>void run(async signal=>{
      await login.resendActivation(pending,signal);
      if(signal.aborted)return;
      setResends(n=>n+1);
      Alert.alert('Demande prise en compte','Consultez votre boîte de réception et vos courriers indésirables.');
    }):undefined}
    onBack={back} submitting={busy} error={error as VerificationErrorReason|null}
    onSubmit={code=>run(async signal=>{
      const tokens=await login.verify(pending,code,signal);
      if(!signal.aborted) await onVerified(tokens);
    })}/>;
  if(step==='forgot') return <ForgotPasswordScreen initialEmail={email} onBack={back}
    submitting={busy} error={error as PasswordErrorReason|null} onSubmit={address=>run(async()=>{
      const result=await recovery.request(address);
      setEmail(result.email);go('reset');
    })}/>;
  if(step==='reset') return <NewPasswordScreen email={email} onBack={back} submitting={busy}
    error={error as PasswordErrorReason|null} onSubmit={values=>run(async()=>{
      await recovery.reset(email,values.code,values.password,values.password);
      go('changed');
    })}/>;
  if(step==='changed') return <PasswordChangedScreen onLogin={()=>go('login')}/>;
  return <LoginScreen initialEmail={email} submitting={busy} error={error as LoginErrorReason|null}
    onBack={back} onCreateAccount={()=>go('signup')} onForgotPassword={value=>{setEmail(value);go('forgot');}}
    onSubmit={values=>run(async signal=>{
      const challenge=await login.start(values.email,values.password,signal);
      setEmail(challenge.email);setPending(challenge);go('code');
    })}/>;
}
