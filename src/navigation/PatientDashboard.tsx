import {useReadWindow} from './useReadWindow';
import {onWindowEnd} from '../services/whileActive';
import {useContext} from 'react';
import {VoiceBlocked} from './useChatVoice';
import type {createMobileMoney} from '../services/mobileMoney';
import {createPaymentHistory} from '../services/paymentHistory';
import {needsOverview,pageLoad,loadPages} from '../services/dashboardLoad';
import {createAttachment} from '../services/attachment';
import {JournalExport} from './JournalExport';
import {createJournalExport} from '../services/journalSelection';
import {createVisibility} from '../services/visibility';
import {confirmSharing} from './confirmSharing';
import {createConnections} from '../services/connections';
import {createLiveChat} from '../services/liveChat';
import {createNotifications} from '../services/notifications';
import {createSupportGroups,createGroupDetail,createGroupExit} from '../services/supportGroups';
import { Inbox } from './Inbox';
import { createMessaging } from '../services/messaging';
import { QuestionnaireFlow } from './QuestionnaireFlow';
import { useState, useEffect, useRef } from 'react';
import { BackHandler } from 'react-native';
import { AmaniText, Band, capitalize, HelpButton, Screen, TopBar, type TabKey } from '../components';
import { hour, longDay, modeLabel } from '../screens/booking/format';
import { HomeScreen, type NextAppointment } from '../screens/home';
import { CheckInSavedScreen, CheckInScreen, DayScreen, JournalScreen, PageEditorScreen,
  PagesScreen, type JournalDay, type JournalPage, type CheckInValues, type PageValues } from '../screens/journal';
import { createConsultations } from '../services/consultations';
import { photoUrl } from '../services/photoUrl';
import { createPages } from '../services/pages';
import { createQuestionnaires } from '../services/questionnaires';
import { createEmotionalJournal } from '../services/emotionalJournal';
import { BreatheFlow } from './BreatheFlow';
import { createResources } from '../services/resources';

type Reply={status:number;data:unknown};
type Write=(path:string,body:unknown)=>Promise<Reply>;
export function createDashboard(get:(path:string,signal?:AbortSignal)=>Promise<Reply>,post:Write,patch:Write,origin:string,remove:(path:string)=>Promise<Reply>,gateway?:ReturnType<typeof createMobileMoney>){
  return {
    visibility:createVisibility(patch),
    collect:createJournalExport(get),
    journal:createEmotionalJournal(get,post,patch,remove),
    pages:createPages(get,post,patch),
    consultations:createConsultations(get,source=>photoUrl(source,origin)),
    groups:{leave:createGroupExit(post),invited:createSupportGroups(get),detail:createGroupDetail(get),notices:createNotifications(get,post)},
    connections:createConnections(get,post),
    messages:{...createMessaging(get,post),gateway,payments:createPaymentHistory(get),attachment:createAttachment(get,origin)},live:createLiveChat(get,origin),
    library:createResources(get,post),
    tests:createQuestionnaires(get,post)
  };
}
type Props={onInbox:(notify:()=>void)=>()=>void;discreet:boolean;deviceLock:boolean;trackTab:()=>((route:string,locked:boolean)=>void);
  requests:boolean;groups:boolean;revision:number;edit:()=>void;
  data:ReturnType<typeof createDashboard>;
  profile:(signal?:AbortSignal)=>Promise<{displayName:string;usesPseudonym:boolean;userId?:string}>;
  onSpecialist:(slug:string)=>void;start:TabKey;onAgenda:()=>void;onTalk:()=>void;onHelp:()=>void;onAccount:()=>void;
};
type Route='export'|'talk'|'today'|'journal'|'breathe'|'check'|'saved'|'day'|'pages'|'write'|'tests';
function today(){
  const d=new Date();
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function nextAppointment(rows:Awaited<ReturnType<Props['data']['consultations']['list']>>):NextAppointment|null {
  const row=rows.filter(r=>r.date && Date.parse(r.date)>Date.now() && r.status==='CONFIRMED')
    .sort((a,b)=>Date.parse(a.date!)-Date.parse(b.date!))[0];
  if(!row?.date)return null;
  // The home screen hides the person, the photo and the time itself in discreet mode.
  return {day:capitalize(longDay(row.date)),time:hour(row.date),
    weekday:capitalize(new Date(row.date).toLocaleDateString('fr-FR',{weekday:'long'})),
    details:[modeLabel(row.mode),row.minutes && row.minutes+' minutes'].filter(Boolean).join(', '),
    professionalName:row.professionalName,photoUrl:row.photoUrl};
}

export function PatientDashboard({onSpecialist,onInbox,trackTab,deviceLock,requests,discreet,groups,revision,edit,data,profile,onAccount,onHelp,onTalk,start,onAgenda}:Props){
  const window=useReadWindow(!useContext(VoiceBlocked));
  const [route,setRoute]=useState<Route>(start);
  const [remember]=useState(trackTab);
  useEffect(()=>{remember(route,deviceLock);},[remember,route,deviceLock]);
  const [days,setDays]=useState<JournalDay[]>([]);
  const [pages,setPages]=useState<JournalPage[]>();
  const [page,setPage]=useState<JournalPage>();
  const savedPage=useRef<JournalPage|undefined>(undefined);
  const [pageFailed,setPageFailed]=useState(false);
  const [pageAttempt,retryPages]=useState(0);
  const pageWindow=useRef<AbortSignal|undefined>(undefined);
  const pageAction=pageLoad(route,pages!==undefined&&pageWindow.current===window);
  useEffect(()=>{
    if(pageAction==='release'){
      savedPage.current=undefined;setPages(undefined);setPage(undefined);setPageFailed(false);
    }
    if(pageAction!=='fetch')return;
    if(!window||window.aborted)return;
    setPageFailed(false);setPages(undefined);
    return onWindowEnd(window,loadPages(data.pages.list,items=>{
      pageWindow.current=window;
      const saved=savedPage.current;
      setPages(saved?[saved,...items.filter(item=>item.id!==saved.id)]:items);
      savedPage.current=undefined;
    },()=>setPageFailed(true)));
  },[pageAction,data,pageAttempt,window]);
  const [appointment,setAppointment]=useState<NextAppointment|null>(null);
  const [name,setName]=useState('Bonjour');
  const [date,setDate]=useState(today);
  const [refresh,setRefresh]=useState(0);
  const [loading,setLoading]=useState(true);
  const [failed,setFailed]=useState(false);
  const [canShare,setCanShare]=useState(false);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState<string|null>(null);
  const writing=useRef(false);
  const day=days.find(d=>d.date===date);
  const current=days.find(d=>d.date===today());
  const overview=needsOverview(route)&&!saving;
  const loaded=useRef<{revision:number;refresh:number;window:AbortSignal}|null>(null);
  useEffect(()=>{
    if(!overview||!window||window.aborted)return;
    if(loaded.current?.window===window&&loaded.current.revision===revision&&loaded.current.refresh===refresh)return;
    const controller=new AbortController();
    const {signal}=controller;
    setLoading(!loaded.current);setFailed(false);
    void Promise.allSettled([
      profile(signal).then(p=>{if(!signal.aborted)setName(p.displayName);}),
      data.journal.history(signal).then(d=>{if(!signal.aborted)setDays(d);}),
      data.consultations.list(signal).then(a=>{if(!signal.aborted)setAppointment(nextAppointment(a));}),
    ]).then(results=>{
      if(signal.aborted)return;
      if(results[2].status==='rejected')setAppointment(null);
      loaded.current={revision,refresh,window};
      setLoading(false);setFailed(results.some(r=>r.status==='rejected'));
    });
    return onWindowEnd(window,()=>controller.abort());
  },[data,profile,refresh,revision,overview,window]);
  useEffect(()=>{
    setCanShare(false);
    if(route!=='check'||!window||window.aborted)return;
    const c=new AbortController();
    data.connections.hasActiveLink(c.signal).then(linked=>{
      if(!c.signal.aborted)setCanShare(linked);
    }).catch(()=>{ /* The private journal remains available. */ });
    return onWindowEnd(window,()=>c.abort());
  },[route,data,revision,window]);
  function go(next:Route){
    if(writing.current)return;
    setError(null);setRoute(next);
  }
  function back(){
    go(route==='write'?'pages':['export','day','check','pages','tests','saved'].includes(route)?'journal':'today');
  }
  useEffect(()=>{
    if(route==='today')return;
    const sub=BackHandler.addEventListener('hardwareBackPress',()=>{back();return true;});
    return ()=>sub.remove();
  },[route]);
  function tab(key:TabKey){go(key);}
  function openDay(value:string){setDate(value);go('day');}
  function check(){setDate(today());go(current?'day':'check');}
  function write(p?:JournalPage){setPage(p);go('write');}
  async function persist(job:()=>Promise<void>){
    if(writing.current)return;
    writing.current=true;setSaving(true);setError(null);
    try{await job();}
    catch{setError('Enregistrement non confirmé. Vérifiez votre carnet avant de réessayer.');}
    finally{writing.current=false;setSaving(false);}
  }
  function saveDay(values:CheckInValues){
    const shared=values.shared===true && canShare;
    const save=shared?data.journal.saveAfterShareConfirmation:data.journal.save;
    void persist(async()=>{
      const saved=await save(values,day?.id);
      setDays(old=>[saved,...old.filter(d=>d.id!==saved.id)]);
      setDate(saved.date);setRoute('saved');
    });
  }
  async function savePage(values:PageValues){
    await persist(async()=>{
      const saved=await data.pages.save(values,page?.id);
      if(!pages)savedPage.current=saved;
      setPages(old=>old?[saved,...old.filter(p=>p.id!==saved.id)]:undefined);
      setPage(undefined);
      setRoute('pages');
    });
  }
  async function deleteDay(){
    if(!day||loading||writing.current)return;
    writing.current=true;setSaving(true);setError(null);
    try{
      await data.journal.deleteDay(day);
      setDays(old=>old.filter(d=>d.id!==day.id));
    }catch(cause){
      setError(cause instanceof Error&&cause.message==='entry-changed'
        ?'La journée a changé. Relisez-la avant de la supprimer.'
        :'Suppression non confirmée. « Réessayer » actualise seulement le carnet.');
    }finally{
      writing.current=false;setSaving(false);
      setRoute('journal');setRefresh(n=>n+1);
    }
  }
  async function shareDay(shared:boolean){
    if(!day||writing.current)return;
    writing.current=true;
    setSaving(true);
    setError(null);
    try{
      await data.visibility('day',day.id,shared);
      setDays(old=>old.map(d=>d.id===day.id?{...d,shared}:d));
    }catch{
      setError('Visibilité non confirmée. Retournez au carnet et actualisez avant de réessayer.');
      setRefresh(n=>n+1);
    }finally{writing.current=false;setSaving(false);}
  }
  const warning=failed?'Certaines informations n’ont pas pu être chargées.':null;
  const retry=()=>setRefresh(n=>n+1);
  if(route==='today'&&loading)return <Screen animated={false}>
    <Band top bottom grow>
      <TopBar right={<HelpButton onPress={onHelp}/>}/>
      <AmaniText>Ouverture de votre espace…</AmaniText>
    </Band>
  </Screen>;
  if(route==='export')return <JournalExport collect={data.collect} back={back}/>
  if(route==='journal')return <JournalScreen onExport={()=>go('export')} entries={days} today={today()} onOpenDay={openDay}
    onCheckIn={check} onWritePage={()=>write()} onOpenPages={()=>go('pages')}
    onOpenQuestionnaires={()=>go('tests')} onSelectTab={tab} onHelp={onHelp}
    loading={loading} error={error??warning} onRetry={()=>{setError(null);retry();}}/>;
  if(route==='day')return <DayScreen key={revision+'-'+refresh} date={date} day={day??null} onBack={back} onWritePage={()=>write()}
    busy={saving||loading} error={error} onToggleShare={day?value=>confirmSharing('day',value,()=>void shareDay(value)):undefined}
    onDelete={day?()=>void deleteDay():undefined}
    onEdit={day&&!day.shared?()=>go('check'):undefined}/>;
  if(route==='check')return <CheckInScreen confirmsSharing canShare={canShare} date={date} onExit={back} onSubmit={saveDay}
    initial={day?{...day,emotions:[...day.emotions??[]],contextTags:[...day.contextTags??[]]}:undefined}
    submitting={saving} error={error}/>;
  if(route==='saved'&&day)return <CheckInSavedScreen shared={day.shared} voice={day} onOpenJournal={()=>go('journal')}
    onHome={()=>go('today')} onFindProfessional={onTalk} onBreathe={()=>go('breathe')} onHelp={onHelp}/>;
  if(route==='pages')return <PagesScreen pages={pages??(savedPage.current?[savedPage.current]:[])} onBack={back} onCreate={()=>write()}
    onOpen={id=>write(pages?.find(p=>p.id===id)??savedPage.current)} loading={!pages&&!pageFailed}
    error={pageFailed?'Chargement des pages impossible.':null} onRetry={()=>retryPages(n=>n+1)}/>;
  if(route==='write')return <PageEditorScreen page={page} onBack={back} onSave={savePage} saving={saving} error={error}/>;
  if(route==='talk')return <Inbox specialist={onSpecialist} onInbox={onInbox} connections={data.connections} startRequests={requests} live={data.live} startGroups={groups&&start==='talk'} access={data.groups} edit={edit} revision={revision} api={data.messages} profile={profile} tab={tab} help={onHelp} directory={onTalk} agenda={onAgenda}/>
  if(route==='breathe')return <BreatheFlow library={data.library} tab={tab} help={onHelp} write={()=>write()}/>;
  if(route==='tests')return <QuestionnaireFlow visibility={data.visibility} tests={data.tests} back={back} tab={tab} help={onHelp} talk={onTalk} write={()=>write()}/>;
  return <HomeScreen displayName={name} appointment={appointment} voice={current??null} discreet={discreet}
    onSelectTab={tab} onHelp={onHelp} onOpenAccount={onAccount} onCheckIn={check} onBreathe={()=>go('breathe')}
    onOpenAppointment={onAgenda} suggestions={[{id:'agenda',title:'Mon agenda',subtitle:'Retrouver mes rendez-vous',color:'sky',icon:'calendar'}]} onOpenSuggestion={onAgenda} onFindProfessional={onTalk} error={warning} onRetry={retry}/>;
}
