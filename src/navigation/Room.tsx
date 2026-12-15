import {whileActive} from '../services/whileActive';
import {callExit} from '../services/callExit';
import {useEffect,useRef,useState,type MutableRefObject} from 'react';
import {Alert,AppState} from 'react-native';
import {RTCView} from 'react-native-webrtc';
import {CallInterruptedScreen,CallScreen,IncomingCallScreen,WaitingRoomScreen,type CallStatus} from '../screens/call';
import {createPeer,type Calls,type Ring,type Kind} from '../services/nativePeer';
import type {createConsultations} from '../services/consultations';

export type Appointment=Awaited<ReturnType<ReturnType<typeof createConsultations>['detail']>>;
export type Session={incoming:Ring}|{appointment:Appointment};
export function useIncoming(api:Calls,enabled:boolean,accept:(call:Ring)=>void){
  useEffect(()=>{
    if(!enabled)return;
    return whileActive(AppState,()=>{
      const c=new AbortController();
      let reading=false;
      async function check(){
        if(reading||AppState.currentState!=='active')return;
        reading=true;
        try{
          const list=await api.incoming(c.signal);
          const ring=list.find(r=>r.status==='pending'&&r.caller&&r.receiver);
          if(ring&&!c.signal.aborted&&AppState.currentState==='active')accept(ring);
        }catch{/* A later foreground check retries the read. */}
        finally{reading=false;}
      }
      void check();
      const timer=setInterval(check,10000);
      return ()=>{c.abort();clearInterval(timer);};
    });
  },[api,enabled,accept]);
}

type Props={session:Session;api:Calls;exit:(connected:boolean)=>void;onBack:MutableRefObject<()=>void>;
  profile:(signal?:AbortSignal)=>Promise<{displayName:string}>};

export function Room({session,api,exit,onBack,profile}:Props){
  const ring='incoming' in session?session.incoming:null;
  const visit='appointment' in session?session.appointment:null;
  const video=ring?ring.media==='video':visit?.mode==='VIDEO';
  const name=ring?.name||visit?.professionalName||'Votre spécialiste';
  const [display,setDisplay]=useState('');
  const [status,setStatus]=useState<CallStatus>('connecting');
  const [busy,setBusy]=useState(false);
  const [interrupted,setInterrupted]=useState(false);
  const [joined,setJoined]=useState(false);
  const [media,setMedia]=useState<{audio:boolean;video?:string}>({audio:false});
  const [remote,setRemote]=useState<string>();
  const [minutes,setMinutes]=useState(0);
  const [error,setError]=useState<string|null>(null);
  const peer=useRef<ReturnType<typeof createPeer>|null>(null);
  const active=useRef<Ring|null>(null);
  const started=useRef(0);
  const pending=useRef(false);
  const alive=useRef(true);
  const ending=useRef(false);
  const stopRinging=useRef<(()=>void)|undefined>(undefined);
  function leave(){
    if(!alive.current)return;
    alive.current=false;
    peer.current?.stop();
    exit(started.current>0);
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
    if(action==='local'){leave();return;}
    if(action==='reject'){void end();return;}
    if(action==='confirm-end'){backForBoth();return;}
    const options=[
      {text:'Rester',style:'cancel' as const},
      {text:'Quitter ici',onPress:leave}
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
    peer.current?.stop();
    setMedia({audio:false});
    setRemote(undefined);
    setInterrupted(true);
  }
  useEffect(()=>{
    alive.current=true;
    const c=new AbortController();
    const p=createPeer(api,video,{
      remote:setRemote,failed:fail,
      state:value=>{
        if(!alive.current)return;
        if(value==='ended'){leave();return;}
        if(value==='failed'){fail();return;}
        if(value==='connected'){
          if(!started.current)started.current=Date.now();
          setStatus('active');
        }else if(value==='disconnected')setStatus('reconnecting');
      }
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
      if(state==='background'){p.silence();setMedia(p.media());}
    });
    const timer=setInterval(()=>{
      if(started.current)setMinutes(Math.floor((Date.now()-started.current)/60000));
    },10000);
    return ()=>{alive.current=false;sub.remove();clearInterval(timer);incomingCheck?.();c.abort();p.stop();};
  },[api,profile,session]);

  async function join(){
    if(pending.current||active.current||!peer.current||!alive.current)return;
    if(visit&&(!display||!visit.receiver))return;
    const joining=peer.current;
    pending.current=true;
    setBusy(true);
    try{
      const call=ring?await api.action(ring.id,'accept'):
        await api.start(visit!.receiver!,video?'video':'audio',visit!.id);
      if(!alive.current||peer.current!==joining)return;
      const other=ring?ring.caller:visit?.receiver;
      if(!other||call.media!==(video?'video':'audio')||
          (ring?call.caller!==other:call.receiver!==other||call.consultationId!==visit?.id))throw Error('unexpected-peer');
      active.current=call;
      stopRinging.current?.();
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
      if(!alive.current||!p)return;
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
  if(interrupted)return <CallInterruptedScreen professionalName={name} onClose={leave} onHelp={help}
    busy={busy} onEndForBoth={active.current?backForBoth:undefined}/>;
  if(joined)return <CallScreen {...controls} status={status} professionalName={name} photoUrl={null}
    remoteVideo={image(remote)} localVideo={image(media.video,true)} elapsedMinutes={minutes}
    plannedMinutes={visit?.minutes??undefined} onEnd={back} onHelp={help}/>;
  if(ring)return <IncomingCallScreen callerName={name} photoUrl={null} video={video}
    onAccept={join} onDecline={back} busy={busy}/>;
  return <WaitingRoomScreen {...controls} professionalName={name} displayName={display||'…'}
    time={new Date(visit!.date!).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}
    preview={image(media.video,true)} onEnter={join} onBack={back} onHelp={help}
    connecting={busy||(!display&&!error)} error={error}/>;
}
