import {watchIncoming} from '../services/incomingWatch';
import type {createCallEvents} from '../services/liveChat';
import {whileActive} from '../services/whileActive';
import {sameCall} from '../services/callResume';
import {callExit} from '../services/callExit';
import {useEffect,useRef,useState,type MutableRefObject} from 'react';
import {Alert,AppState} from 'react-native';
import {RTCView} from 'react-native-webrtc';
import {CallInterruptedScreen,CallScreen,IncomingCallScreen,WaitingRoomScreen,type CallStatus} from '../screens/call';
import {createPeer,type Calls,type Ring,type Kind} from '../services/nativePeer';
import type {createConsultations} from '../services/consultations';

export type Appointment=Awaited<ReturnType<ReturnType<typeof createConsultations>['detail']>>;
export type Session={incoming:Ring}|{appointment:Appointment};
export function useIncoming(api:Calls,listen:ReturnType<typeof createCallEvents>,enabled:boolean,accept:(call:Ring)=>void){
  useEffect(()=>{
    if(!enabled)return;
    return whileActive(AppState,()=>watchIncoming(api.incoming,listen,ring=>{
      if(AppState.currentState==='active')accept(ring);
    }));
  },[api,listen,enabled,accept]);
}

type Props={hidden:boolean;session:Session;api:Calls;exit:(connected:boolean)=>void;onBack:MutableRefObject<()=>void>;
  profile:(signal?:AbortSignal)=>Promise<{displayName:string}>};

export function Room({session,api,exit,onBack,profile,hidden}:Props){
  const locked=useRef(hidden);
  locked.current=hidden;
  const ring='incoming' in session?session.incoming:null;
  const visit='appointment' in session?session.appointment:null;
  const video=ring?ring.media==='video':visit?.mode==='VIDEO';
  const name=ring?.name||visit?.professionalName||'Votre spécialiste';
  const [display,setDisplay]=useState('');
  const [status,setStatus]=useState<CallStatus>('connecting');
  const [busy,setBusy]=useState(false);
  const [interrupted,setInterrupted]=useState(false);
  const [resumable,setResumable]=useState(false);
  const attempt=useRef(0);
  const [joined,setJoined]=useState(false);
  const [media,setMedia]=useState<{audio:boolean;video?:string}>({audio:false});
  const [remote,setRemote]=useState<string>();
  const [minutes,setMinutes]=useState(0);
  const [error,setError]=useState<string|null>(null);
  const peer=useRef<ReturnType<typeof createPeer>|null>(null);
  const active=useRef<Ring|null>(null);
  const started=useRef(0);
  const answered=useRef(!!ring);
  const pending=useRef(false);
  const alive=useRef(true);
  const ending=useRef(false);
  const stopRinging=useRef<(()=>void)|undefined>(undefined);
  useEffect(()=>{
    if(hidden){
      peer.current?.pause();
      setMedia({audio:false});
    }
  },[hidden]);
  function leave(){
    if(!alive.current)return;
    alive.current=false;
    peer.current?.stop();
    exit(started.current>0);
  }
  /** Leaves without closing the appointment. An unanswered call also stops ringing. */
  function quit(){
    const call=active.current;
    leave();
    // Not confirmed: coming back to the room starts over anyway.
    if(call&&!answered.current)api.withdraw(call.id).catch(()=>{});
  }
  async function end(){
    if(!alive.current||ending.current||pending.current)return;
    ending.current=true;
    peer.current?.stop();
    const call=active.current;
    leave();
    try{
      if(call)await api.action(call.id,'end');
      else if(ring)await api.action(ring.id,'reject');
    }catch{Alert.alert('Appel fermé sur ce téléphone','La fin de l’appel n’a pas été confirmée par le serveur.');}
  }
  function back(){
    const action=callExit({interrupted,pending:pending.current,hasCall:!!active.current,
      connected:started.current>0,incoming:!!ring});
    if(action==='local'){quit();return;}
    if(action==='reject'){void end();return;}
    if(action==='confirm-end'){backForBoth();return;}
    const options=[
      {text:'Rester',style:'cancel' as const},
      {text:'Quitter ici',onPress:quit}
    ];
    if(action==='choose')options.push({text:'Clôturer le rendez-vous',onPress:backForBoth});
    Alert.alert('Quitter sur ce téléphone ?',
      'Le micro et la caméra seront coupés ici. La demande peut encore être active sur le serveur.'+
      (ring?'':' L’appel peut continuer à sonner chez le spécialiste.'),options);
  }
  function backForBoth(){
    if(!alive.current||!active.current)return;
    Alert.alert('Terminer cet appel ?',active.current?.consultationId?'Le serveur clôturera également le rendez-vous.':'La communication sera coupée.',[
      {text:interrupted?'Annuler':'Rester',style:'cancel'},{text:'Terminer',onPress:()=>void end()}
    ]);
  }
  useEffect(()=>{onBack.current=back;});
  function fail(){
    if(!alive.current)return;
    attempt.current++;
    setResumable(false);
    peer.current?.stop();
    setMedia({audio:false});
    setRemote(undefined);
    pending.current=false;
    setBusy(false);
    setInterrupted(true);
  }
  useEffect(()=>{
    alive.current=true;
    const c=new AbortController();
    const p=createPeer(api,video,{
      remote:setRemote,failed:fail,
      state:value=>{
        if(!alive.current)return;
        if(value==='paused'){
          pending.current=false;
          attempt.current++;
          setMedia({audio:false});
          setBusy(false);
          setResumable(true);
          setInterrupted(true);
          return;
        }
        if(value==='ended'){leave();return;}
        if(value==='failed'){fail();return;}
        if(value==='answered'){
          answered.current=true;
          setStatus(old=>old==='waiting'?'connecting':old);
          return;
        }
        if(value==='connected'){
          answered.current=true;
          if(!started.current)started.current=Date.now();
          if(locked.current||AppState.currentState!=='active'){peer.current?.pause();return;}
          setInterrupted(false);
          setResumable(false);
          setStatus('active');
        }else if(value==='disconnected')setStatus('reconnecting');
      }
    },()=>{
      // Patients may arrive early: keep waiting for as long as the room is open.
      const closes=visit?.date&&visit.minutes?Date.parse(visit.date)+visit.minutes*60000:0;
      return Math.max(90000,closes-Date.now());
    });
    peer.current=p;
    if(visit)profile(c.signal).then(r=>setDisplay(r.displayName)).catch(()=>setError('Profil indisponible. Rouvrez la salle.'));
    const incomingCheck=ring?whileActive(AppState,()=>{
      const poll=new AbortController();
      let checking=false;
      async function verify(){
        if(checking||pending.current||active.current||!ring)return;
        checking=true;
        try{
          const latest=await api.detail(ring.id,poll.signal);
          if(!poll.signal.aborted&&!pending.current&&!active.current&&latest.status!=='pending')leave();
        }catch{/* Temporary network loss is not a rejection. */}
        finally{checking=false;}
      }
      void verify();
      const interval=setInterval(verify,4000);
      return ()=>{poll.abort();clearInterval(interval);};
    }):undefined;
    stopRinging.current=incomingCheck;
    const sub=AppState.addEventListener('change',state=>{
      if(state!=='active'){p.pause();setMedia({audio:false});}
    });
    const timer=setInterval(()=>{
      if(started.current)setMinutes(Math.floor((Date.now()-started.current)/60000));
    },10000);
    return ()=>{alive.current=false;sub.remove();clearInterval(timer);incomingCheck?.();c.abort();p.stop();};
  },[api,profile,session]);

  async function rejoin(){
    const call=active.current;
    const p=peer.current;
    if(locked.current||AppState.currentState!=='active'||!resumable||pending.current||busy||!call||!p||!alive.current||ending.current)return;
    pending.current=true;
    const version=++attempt.current;
    const current=()=>alive.current&&p===peer.current&&version===attempt.current&&!locked.current&&AppState.currentState==='active';
    setBusy(true);
    const result=await p.rejoin(call,current);
    if(!current())return;
    pending.current=false;
    setBusy(false);
    if(result==='closed'){
      leave();
      Alert.alert('Salle indisponible','Cet appel n’est plus actif. Consultez votre agenda.');
    }else if(result==='offline'){
      Alert.alert('Connexion indisponible','Vérifiez votre connexion puis réessayez. Votre micro et votre caméra restent coupés.');
    }
  }
  async function join(){
    if(pending.current||active.current||!peer.current||!alive.current)return;
    if(visit&&(!display||!visit.receiver))return;
    const joining=peer.current;
    pending.current=true;
    setBusy(true);
    try{
      const call=ring?await api.action(ring.id,'accept'):
        await api.start(visit!.receiver!,video?'video':'audio',visit!.id);
      if(!alive.current||peer.current!==joining){
        if(!ring)api.withdraw(call.id).catch(()=>{});
        return;
      }
      const other=ring?ring.caller:visit?.receiver;
      if(!other||call.media!==(video?'video':'audio')||
          (ring?call.status!=='active'||!sameCall(ring,call):
            !call.caller||call.receiver!==other||call.consultationId!==visit?.id||!['active','pending'].includes(call.status)))throw Error('unexpected-peer');
      active.current=call;
      stopRinging.current?.();
      if(!ring)setStatus('waiting');
      setJoined(true);
      await joining.start(call,!ring,other);
    }catch{
      if(!alive.current||peer.current!==joining)return;
      if(active.current)fail();
      else if(ring){Alert.alert('Appel indisponible');leave();}
      else {joining.silence();setMedia(joining.media());setError('Connexion non confirmée. Vérifiez le rendez-vous et le créneau avant de réessayer.');}
    }finally{pending.current=false;setBusy(false);}
  }
  function toggle(kind:Kind){
    async function change(){
      const p=peer.current;
      if(!alive.current||!p||locked.current||AppState.currentState!=='active')return;
      try{await p.toggle(kind);setMedia(p.media());}
      catch{Alert.alert('Accès impossible','Vérifiez les autorisations et la disponibilité de cet appareil.');}
    }
    if(kind==='video'&&!media.video)Alert.alert('Ouvrir la caméra ?', 'Votre visage sera visible sans filtre pendant la communication.',[
      {text:'Annuler',style:'cancel'},{text:'Ouvrir',onPress:()=>void change()}
    ]);
    else void change();
  }
  const help=()=>{
    peer.current?.silence();setMedia({audio:false});
    Alert.alert('Aide','Micro et caméra coupés. Cette version de test ne déclenche aucune alerte.');
  };
  const controls={microphoneOn:media.audio,cameraOn:!!media.video,onToggleMicrophone:()=>toggle('audio'),
    onToggleCamera:video?()=>toggle('video'):undefined};
  const image=(url?:string,mirror=false)=>url?<RTCView streamURL={url} mirror={mirror} zOrder={mirror?1:0}
    objectFit="cover" style={{flex:1,width:'100%'}}/>:undefined;
  if(interrupted)return <CallInterruptedScreen professionalName={name} onClose={quit} onHelp={help}
    onRejoin={resumable?rejoin:undefined} busy={busy} unanswered={!answered.current} onEndForBoth={active.current&&answered.current?backForBoth:undefined}/>;
  if(joined)return <CallScreen {...controls} status={status} professionalName={name} photoUrl={visit?.photoUrl??null}
    remoteVideo={image(remote)} localVideo={image(media.video,true)} elapsedMinutes={minutes}
    plannedMinutes={visit?.minutes??undefined} onEnd={back} onHelp={help}/>;
  if(ring)return <IncomingCallScreen callerName={name} photoUrl={null} video={video}
    onAccept={join} onDecline={back} busy={busy}/>;
  return <WaitingRoomScreen {...controls} professionalName={name} photoUrl={visit?.photoUrl??null} displayName={display||'…'}
    time={new Date(visit!.date!).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}
    preview={image(media.video,true)} onEnter={join} onBack={back} onHelp={help}
    connecting={busy||(!display&&!error)} error={error}/>;
}
