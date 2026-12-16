import * as secureStore from 'expo-secure-store';
import {ChatUnlockFlow} from './ChatUnlockFlow';
import {createUnlockAttempt} from '../services/chatUnlock';
import type {createMobileMoney} from '../services/mobileMoney';
import type {createPaymentHistory} from '../services/paymentHistory';
import {syncNotices} from '../services/noticeSync';
import {whileActive} from '../services/whileActive';
import {usePlayback} from './usePlayback';
import {useChatVoice,VoiceBlocked} from './useChatVoice';
import {useChatUpload} from './ChatUpload';
import type {SelectedFile} from '../services/messaging';
import {draftVault} from './draftVault';
import {createMediaDelivery} from '../services/mediaDelivery';
import {chatSending} from '../services/chatSending';
import {useAttachment} from './useAttachment';
import type {createAttachment} from '../services/attachment';
import {Requests} from './Requests';
import type {createConnections} from '../services/connections';
import {syncConversation} from '../services/conversationSync';
import type {createLiveChat} from '../services/liveChat';
import {Groups,type GroupAccess} from './Groups';
import {useContext,useEffect,useRef,useState} from 'react';
import {Alert,AppState,BackHandler} from 'react-native';
import type {TabKey} from '../components';
import type {createMessaging} from '../services/messaging';
import {TalkScreen,ConversationScreen,type ChatQuota,type ChatMessage} from '../screens/talk';

type Service=ReturnType<typeof createMessaging>&{attachment:ReturnType<typeof createAttachment>;
  gateway?:ReturnType<typeof createMobileMoney>;payments:ReturnType<typeof createPaymentHistory>};
type Thread=Awaited<ReturnType<Service['conversations']>>[number];
type Props={
  onInbox:(notify:()=>void)=>()=>void;
  connections:ReturnType<typeof createConnections>;startRequests:boolean;
  startGroups:boolean;access:GroupAccess;edit:()=>void;revision:number;
  api:Service;live:ReturnType<typeof createLiveChat>;
  profile:(signal?:AbortSignal)=>Promise<{displayName:string;usesPseudonym:boolean;userId?:string}>;
  tab:(key:TabKey)=>void;
  help:()=>void;
  specialist:(slug:string)=>void;
  directory:()=>void;
  agenda:()=>void;
};
function title(thread:Thread,user:string){
  const others=thread.participants.filter(p=>p.id!==user);
  return thread.name||(others.length===1&&others[0]?.name)||'Conversation';
}

export function Inbox({specialist,onInbox,connections,startRequests,live,startGroups,access,edit,revision,api,profile,tab,help,directory,agenda}:Props){
  const [drafts]=useState(draftVault.current);
  const [showRequests,setShowRequests]=useState(startRequests);
  const [showGroups,setShowGroups]=useState(startGroups);
  const [visibleName,setVisibleName]=useState('');
  const [threads,setThreads]=useState<Thread[]>([]);
  const [thread,open]=useState<Thread>();
  const [user,setUser]=useState('');
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState<string|null>(null);
  const [attempt,retry]=useState(0);
  const covered=useContext(VoiceBlocked);
  useEffect(()=>{
    if(thread||covered||showGroups)return;
    return whileActive(AppState,()=>{
      setLoading(true);setError(null);setVisibleName('');
      let identity:Awaited<ReturnType<typeof profile>>|undefined;
      // Requests need the account id, but only the visible list needs live updates.
      const watch=syncNotices(showRequests?()=>()=>{}:onInbox,async signal=>{
        const [p,items]=await Promise.all([identity??profile(signal),
          showRequests?Promise.resolve([]):api.conversations(signal)]);
        if(!p.userId)throw Error('missing-user');
        identity=p;
        return {userId:p.userId,name:p.displayName,items};
      },result=>{
        drafts.select(result.userId);
        setUser(result.userId);setVisibleName(result.name);
        if(!showRequests)setThreads(result.items);
        setLoading(false);setError(null);
      },()=>{
        setError('Impossible de charger les conversations.');setLoading(false);
      },()=>false);
      return watch.stop;
    });
  },[thread,covered,showGroups,showRequests,api,profile,attempt,revision,drafts,onInbox]);
  if(thread)return <Chat specialist={specialist} connections={connections} key={thread.id} drafts={drafts} live={live} thread={thread} api={api} user={user} back={()=>open(undefined)}
    help={help} directory={directory}/>;
  if(showRequests)return <Requests service={connections} me={user} tab={tab} directory={directory} help={help}
    back={()=>setShowRequests(false)} open={(id,item)=>open({id,name:item.name,group:false,unread:0,
      professional:String(item.user),participants:[]})}/>;
  if(showGroups)return <Groups access={access} profile={profile} edit={edit} revision={revision}
    tab={key=>{setShowGroups(false);tab(key);}} back={()=>setShowGroups(false)} help={help} directory={directory}
    left={id=>{drafts.forget(id);setThreads(old=>old.filter(t=>t.id!==id));retry(n=>n+1);}}
    enter={(id,account,name,participants)=>{
      drafts.select(account);
      setUser(account);
      open({id,name,group:true,professional:null,unread:0,participants});
    }}/>;
  return <TalkScreen onOpenRequests={()=>setShowRequests(true)} onOpenGroups={()=>setShowGroups(true)} conversations={threads.map(t=>({id:t.id,name:title(t,user),unread:t.unread,photoUrl:null}))}
    onOpenConversation={id=>{
      const item=threads.find(t=>t.id===id);
      if(!item?.group){open(item);return;}
      if(!visibleName)return;
      Alert.alert('Nom visible dans ce groupe',visibleName,[
        {text:'Annuler',style:'cancel'},
        {text:'Modifier',onPress:edit},
        {text:'Entrer',onPress:()=>open(item)}
      ]);
    }} onFindProfessional={directory}
    onOpenAgenda={agenda} onSelectTab={tab} onHelp={help} loading={loading}
    error={error} onRetry={()=>retry(n=>n+1)}/>;
}

function confirmResend(){
  return new Promise<boolean>(resolve=>Alert.alert(
    'Renvoyer ce message ?',
    'Il est peut-être déjà arrivé. Vérifiez la discussion pour éviter un doublon.',
    [{text:'Vérifier la discussion',style:'cancel',onPress:()=>resolve(false)},
      {text:'Renvoyer',onPress:()=>resolve(true)}],
    {cancelable:true,onDismiss:()=>resolve(false)}
  ));
}
type ChatProps=Pick<Props,'connections'|'live'|'api'|'help'|'directory'|'specialist'>&{drafts:ReturnType<typeof draftVault.current>;thread:Thread;user:string;back:()=>void};
function Chat({specialist,connections,drafts,live,thread,user,api,back,help,directory}:ChatProps){
  const covered=useContext(VoiceBlocked);
  const preview=useAttachment(api.attachment,thread.id);
  const [messages,setMessages]=useState<ChatMessage[]>([]);
  const [quota,setQuota]=useState<ChatQuota|null>(null);
  const [error,setError]=useState<string|null>(null);
  const [loading,setLoading]=useState(true);
  const [attempt,retry]=useState(0);
  const [reconnecting,setReconnecting]=useState(false);
  const resync=useRef<(()=>Promise<void>)|undefined>(undefined);
  const sending=useRef(false);
  const revision=useRef(0);
  const [offer,setOffer]=useState<{connection:number;name:string}>();
  const professional=thread.professional;
  const {paused,canSend,canRetry}=chatSending({loading,error,professional,quota});
  const [media]=useState(createMediaDelivery);
  useEffect(()=>{
    const sub=AppState.addEventListener('change',state=>{if(state!=='active')media.interrupt();});
    return ()=>{media.interrupt();sub.remove();};
  },[media]);
  const ready=useRef(false);
  useEffect(()=>{
    ready.current=canSend&&!covered&&!offer;
    return ()=>{ready.current=false;media.interrupt();};
  },[canSend,covered,offer,media]);
  const close=()=>{if(!sending.current)back();};
  useEffect(()=>{
    if(offer)return;
    const sub=BackHandler.addEventListener('hardwareBackPress',()=>{close();return true;});
    return ()=>sub.remove();
  },[back,offer]);
  useEffect(()=>{
    if(covered||offer)return;
    return whileActive(AppState,()=>{
      setLoading(true);
      const c=new AbortController();
      const sync=syncConversation(live,thread.id,refresh,setReconnecting);
      resync.current=sync.refresh;
      return ()=>{resync.current=undefined;c.abort();sync.stop();};
      async function refresh(){
        if(sending.current)return;
        const version=revision.current;
        try{
          const [rows,limit]=await Promise.all([api.history(thread.id,c.signal),
            professional?api.quota(professional,c.signal).catch(()=>null):null]);
          if(c.signal.aborted||version!==revision.current)return;
          setMessages(rows.map(m=>({...m,mine:m.senderId===user,
            authorName:thread.participants.find(p=>p.id===m.senderId)?.name||undefined})));
          setQuota(limit);
          setError(null);
          return !professional||limit!==null;
        }catch{
          if(!c.signal.aborted&&version===revision.current){
            setError('Actualisation impossible. Vérifiez votre connexion.');
            return false;
          }
        }finally{
          if(!c.signal.aborted)setLoading(false);
        }
      }
    });
  },[thread,user,api,attempt,live,covered,offer]);
  const [uploading,setUploading]=useState(false);
  async function send(text:string|SelectedFile,available=()=>true){
    if(sending.current||!canSend)return false;
    sending.current=true;
    if(typeof text!=='string')setUploading(true);
    revision.current++;
    try{
      const active=()=>ready.current&&AppState.currentState==='active'&&draftVault.current()===drafts;
      if(typeof text==='string'){
        if(!await drafts.prepare(user,thread.id,text,confirmResend,draftVault.flush,active)||!active())return false;
      }
      const post=()=>api.send(thread.id,text,user);
      const saved=typeof text==='string'?await post():
        await media.deliver(text,()=>active()&&available(),confirmResend,post);
      if(!saved)return false;
      if(typeof text==='string')drafts.sent(user,thread.id,text);
      setMessages(old=>[...old.filter(m=>m.id!==saved.id),{...saved,mine:true}]);
      setQuota(q=>q&&!q.unlocked?{...q,remaining:Math.max(0,q.remaining-1)}:q);
      return true;
    }catch(e){
      if(e instanceof Error&&e.message==='chat-limit-reached'){
        if(typeof text==='string')drafts.refused(user,thread.id,text);
        setQuota(q=>q?{...q,unlocked:false,remaining:0}:null);
        retry(n=>n+1);
      }else setError('Envoi non confirmé. Actualisez la conversation avant de réessayer.');
      return false;
    }finally{sending.current=false;setUploading(false);void resync.current?.();}
  }
  const lookup=useRef<AbortController|null>(null);
  const exhausted=!!quota&&!quota.unlocked&&quota.remaining===0;
  useEffect(()=>{
    const cancel=()=>{lookup.current?.abort();lookup.current=null;};
    const sub=AppState.addEventListener('change',state=>{if(state!=='active')cancel();});
    return ()=>{sub.remove();cancel();};
  },[exhausted,professional,covered]);
  async function continueChat(){
    if(!professional||!exhausted||lookup.current||thread.group||covered||AppState.currentState!=='active')return;
    const c=new AbortController();
    lookup.current=c;
    const next=await connections.continuation(professional,c.signal).catch(()=>'unknown');
    if(c.signal.aborted)return;
    lookup.current=null;
    if(AppState.currentState!=='active')return;
    if(next==='help'){help();return;}
    if(next==='free'){void resync.current?.();return;}
    if(typeof next==='object'&&next.kind==='consultation'){
      Alert.alert('Continuer avec ce spécialiste',
        'Consultez son tarif et ses créneaux. Si vous avez déjà réservé, vérifiez votre rendez-vous dans l’agenda.',[
          {text:'Retour',style:'cancel'},
          {text:'Voir sa fiche',onPress:()=>{if(AppState.currentState==='active')specialist(next.slug);}}
        ]);
      return;
    }
    if(typeof next==='object'&&next.kind==='spiritual'){
      if(api.gateway){audio.stop?.();setOffer(next);}
      else Alert.alert('Paiement indisponible','Cette version ne permet pas de régler la messagerie.');
      return;
    }
    if(next==='directory'){directory();return;}
    Alert.alert('Discussion indisponible','Le lien avec votre accompagnant n’a pas pu être vérifié.',[
      {text:'Retour',style:'cancel'},{text:'Ouvrir l’aide',onPress:help}
    ]);
  }
  const attachments=useChatUpload(!canSend||uploading,send);
  const voice=useChatVoice(send,canSend&&!uploading,media.ticket);
  const audio=usePlayback(thread.id,async(id,signal)=>{
    if(!messages.some(m=>m.id===id&&m.type==='AUDIO'))throw Error('unknown-audio');
    return api.attachment(thread.id,id,signal);
  },!!voice&&voice.status!=='idle');
  useEffect(()=>{
    if(audio.playingId&&!messages.some(m=>m.id===audio.playingId))audio.stop?.();
  },[messages,audio.playingId,audio.stop]);
  const gateway=api.gateway;
  if(offer&&professional&&gateway)return <ChatUnlockFlow covered={covered} help={help} name={offer.name}
    back={()=>{setLoading(true);setOffer(undefined);}}
    create={()=>createUnlockAttempt(user,professional,offer.connection,api,connections,gateway,api.payments,secureStore)}/>;
  return <ConversationScreen playbackOf={audio.playbackOf} voice={voice?{...voice,onStart:()=>{audio.stop?.();voice.onStart();}}:undefined} sendingPaused={uploading?(voice?.sending?'Envoi du message vocal…':'Envoi de la pièce jointe…'):paused} group={thread.group} reconnecting={reconnecting} name={title(thread,user)} messages={messages} onBack={close}
    attachments={attachments}
    initialDraft={drafts.read(user,thread.id)} onDraftChange={text=>drafts.write(user,thread.id,text)}
    onOpenAttachment={id=>{if(messages.some(m=>m.id===id))preview(id);}}
    onReport={async(id,reason)=>{
      if(!messages.some(message=>message.id===id&&!message.mine))return false;
      return api.report(id,reason);
    }}
    onHelp={help} onSend={send} quota={quota} onUnlock={continueChat} loading={loading}
    error={loading?null:error} onRetry={canRetry?()=>{setLoading(true);void resync.current?.();}:undefined}/>;
}
