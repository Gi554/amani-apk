import { useState, useEffect, useRef } from 'react';
import { BackHandler } from 'react-native';
import { AmaniText, Band, Button, ListRow, Notice, Screen, TopBar, type TabKey } from '../components';
import { HomeScreen, type NextAppointment } from '../screens/home';
import { CheckInSavedScreen, CheckInScreen, DayScreen, JournalScreen, PageEditorScreen,
  PagesScreen, type JournalDay, type JournalPage, type CheckInValues, type PageValues } from '../screens/journal';
import { createConsultations } from '../services/consultations';
import { createPages } from '../services/pages';
import { createQuestionnaires } from '../services/questionnaires';
import { createEmotionalJournal } from '../services/emotionalJournal';
import { BreathingHeart, type BreathPhase } from '../animations';
import { spacing } from '../theme';

type Reply={status:number;data:unknown};
type Write=(path:string,body:unknown)=>Promise<Reply>;
export function createDashboard(get:(path:string,signal?:AbortSignal)=>Promise<Reply>,post:Write,patch:Write){
  return {
    journal:createEmotionalJournal(get,post,patch),
    pages:createPages(get,post,patch),
    consultations:createConsultations(get),
    tests:createQuestionnaires(get,post)
  };
}
type Props={
  data:ReturnType<typeof createDashboard>;
  profile:(signal?:AbortSignal)=>Promise<{displayName:string}>;
  onTalk:()=>void;onHelp:()=>void;onAccount:()=>void;
};
type Route='today'|'journal'|'breathe'|'check'|'saved'|'day'|'pages'|'write'|'appointment'|'tests';
function today(){
  const d=new Date();
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function nextAppointment(rows:Awaited<ReturnType<Props['data']['consultations']['list']>>):NextAppointment|null {
  const row=rows.filter(r=>r.date && Date.parse(r.date)>Date.now() && ['CONFIRMED','SCHEDULED'].includes(r.status))
    .sort((a,b)=>Date.parse(a.date!)-Date.parse(b.date!))[0];
  if(!row?.date)return null;
  const when=new Date(row.date);
  const day=when.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  const time=when.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
  return {day,time,weekday:when.toLocaleDateString('fr-FR',{weekday:'long'}),
    details:[row.mode==='VIDEO'?'Vidéo':row.mode==='AUDIO'?'Audio':'Chat',row.minutes && row.minutes+' min'].filter(Boolean).join(' · ')};
}

export function PatientDashboard({data,profile,onAccount,onHelp,onTalk}:Props){
  const [route,setRoute]=useState<Route>('today');
  const [days,setDays]=useState<JournalDay[]>([]);
  const [pages,setPages]=useState<JournalPage[]>([]);
  const [appointment,setAppointment]=useState<NextAppointment|null>(null);
  const [name,setName]=useState('Bonjour');
  const [date,setDate]=useState(today);
  const [page,setPage]=useState<JournalPage>();
  const [refresh,setRefresh]=useState(0);
  const [loading,setLoading]=useState(true);
  const [failed,setFailed]=useState(false);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState<string|null>(null);
  const writing=useRef(false);
  const day=days.find(d=>d.date===date);
  const current=days.find(d=>d.date===today());
  useEffect(()=>{
    const controller=new AbortController();
    const {signal}=controller;
    setLoading(true);setFailed(false);
    void Promise.allSettled([
      profile(signal).then(p=>{if(!signal.aborted)setName(p.displayName);}),
      data.journal.history(signal).then(d=>{if(!signal.aborted)setDays(d);}),
      data.consultations.list(signal).then(a=>{if(!signal.aborted)setAppointment(nextAppointment(a));}),
      data.pages.list(signal).then(p=>{if(!signal.aborted)setPages(p);}),
    ]).then(results=>{
      if(signal.aborted)return;
      setLoading(false);setFailed(results.some(r=>r.status==='rejected'));
    });
    return ()=>controller.abort();
  },[data,profile,refresh]);
  function go(next:Route){
    if(writing.current)return;
    setError(null);setRoute(next);
  }
  function back(){
    go(route==='write'?'pages':['day','check','pages','tests','saved'].includes(route)?'journal':'today');
  }
  useEffect(()=>{
    if(route==='today')return;
    const sub=BackHandler.addEventListener('hardwareBackPress',()=>{back();return true;});
    return ()=>sub.remove();
  },[route]);
  function tab(key:TabKey){if(key==='talk')onTalk();else go(key);}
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
  async function saveDay(values:CheckInValues){
    await persist(async()=>{
      const saved=await data.journal.save(values,day?.id);
      setDays(old=>[saved,...old.filter(d=>d.id!==saved.id)]);
      setDate(saved.date);setRoute('saved');
    });
  }
  async function savePage(values:PageValues){
    await persist(async()=>{
      const saved=await data.pages.save(values,page?.id);
      setPages(old=>[saved,...old.filter(p=>p.id!==saved.id)]);
      setRoute('pages');
    });
  }
  const warning=failed?'Certaines informations n’ont pas pu être chargées.':null;
  const retry=()=>setRefresh(n=>n+1);
  if(route==='today'&&loading)return <Screen><Band top bottom grow><AmaniText>Ouverture de votre espace…</AmaniText></Band></Screen>;
  if(route==='journal')return <JournalScreen entries={days} today={today()} onOpenDay={openDay}
    onCheckIn={check} onWritePage={()=>write()} onOpenPages={()=>go('pages')}
    onOpenQuestionnaires={()=>go('tests')} onSelectTab={tab} onHelp={onHelp}
    loading={loading} error={warning} onRetry={retry}/>;
  if(route==='day')return <DayScreen date={date} day={day??null} onBack={back} onWritePage={()=>write()}
    onEdit={day&&!day.shared?()=>go('check'):undefined}/>;
  if(route==='check')return <CheckInScreen date={date} onExit={back} onSubmit={saveDay}
    initial={day?{...day,emotions:[...day.emotions??[]],contextTags:[...day.contextTags??[]]}:undefined}
    submitting={saving} error={error}/>;
  if(route==='saved'&&day)return <CheckInSavedScreen voice={day} onOpenJournal={()=>go('journal')}
    onHome={()=>go('today')} onFindProfessional={onTalk} onBreathe={()=>go('breathe')} onHelp={onHelp}/>;
  if(route==='pages')return <PagesScreen pages={pages} onBack={back} onCreate={()=>write()}
    onOpen={id=>write(pages.find(p=>p.id===id))} loading={loading} error={warning} onRetry={retry}/>;
  if(route==='write')return <PageEditorScreen page={page} onBack={back} onSave={savePage} saving={saving} error={error}/>;
  if(route==='breathe')return <Pause onBack={back}/>;
  if(route==='tests')return <Tests data={data} onBack={back}/>;
  if(route==='appointment'&&appointment)return <Screen><Band color="sky" top bottom grow style={{gap:spacing.lg}}>
    <TopBar onBack={back}/><AmaniText variant="title">{appointment.day}</AmaniText>
    <AmaniText variant="heading">{appointment.time}</AmaniText><AmaniText>{appointment.details}</AmaniText>
  </Band></Screen>;
  return <HomeScreen displayName={name} appointment={appointment} voice={current??null} discreet
    onSelectTab={tab} onHelp={onHelp} onOpenAccount={onAccount} onCheckIn={check} onBreathe={()=>go('breathe')}
    onOpenAppointment={()=>go('appointment')} onFindProfessional={onTalk} error={warning} onRetry={retry}/>;
}

function Pause({onBack}:{onBack:()=>void}){
  const [active,setActive]=useState(true);
  const [phase,setPhase]=useState<BreathPhase>('in');
  return <Screen darkTop><Band color="night" top bottom grow style={{alignItems:'center',justifyContent:'center',gap:spacing.xl}}>
    <BreathingHeart active={active} onPhaseChange={setPhase}/>
    <AmaniText variant="title">{!active?'Pause':phase==='in'?'Inspirez':'Expirez'}</AmaniText>
    <Button label={active?'Pause':'Reprendre'} onPress={()=>setActive(!active)}/>
    <Button label="Terminer" variant="outline" onPress={onBack}/>
  </Band></Screen>;
}

function Tests({data,onBack}:{data:Props['data'];onBack:()=>void}){
  const [items,setItems]=useState<Awaited<ReturnType<typeof data.tests.list>>>();
  const [failed,setFailed]=useState(false);
  const [selected,setSelected]=useState<string>();
  useEffect(()=>{
    const c=new AbortController();
    data.tests.list(c.signal).then(setItems).catch(()=>{if(!c.signal.aborted)setFailed(true);});
    return ()=>c.abort();
  },[data]);
  const item=items?.find(it=>it.slug===selected);
  return <Screen><Band top bottom grow style={{gap:spacing.md}}>
    <TopBar onBack={item?()=>setSelected(undefined):onBack}/>
    <AmaniText variant="title">{item?.title??'Questionnaires'}</AmaniText>
    {failed?<Notice message="Questionnaires indisponibles."/>:!items?<AmaniText>Chargement…</AmaniText>:
      item?<><AmaniText>{item.description}</AmaniText><AmaniText>{item.disclaimer}</AmaniText>
        <Notice message="La passation n’est pas encore disponible dans cette version de test."/></>:
      items.length===0?<AmaniText>Aucun questionnaire disponible.</AmaniText>:
      items.map(q=><ListRow key={q.slug} title={q.title} onPress={()=>setSelected(q.slug)}/>)}
  </Band></Screen>;
}
