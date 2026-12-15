import type {createVisibility} from '../services/visibility';
import {confirmSharing} from './confirmSharing';
import {useState, useEffect, useRef} from 'react';
import {BackHandler} from 'react-native';
import type {TabKey} from '../components';
import type {createQuestionnaires} from '../services/questionnaires';
import {QuestionnairesScreen, QuestionScreen, ResultScreen, type QuestionnaireResult} from '../screens/questionnaires';

type Service = ReturnType<typeof createQuestionnaires>;
type Props = {
  tests: Service;visibility:ReturnType<typeof createVisibility>;
  back: () => void;
  help: () => void;
  talk: () => void;
  write: () => void;
  tab: (key: TabKey) => void;
};

export function QuestionnaireFlow({visibility,tests,back,help,talk,write,tab}:Props) {
  const [items,setItems]=useState<Awaited<ReturnType<Service['list']>>>([]);
  const [results,setResults]=useState<QuestionnaireResult[]>([]);
  const [form,setForm]=useState<Awaited<ReturnType<Service['load']>>>();
  const [result,setResult]=useState<QuestionnaireResult>();
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState<string|null>(null);
  const [attempt,retry]=useState(0);
  const request=useRef<AbortController|null>(null);
  const pending=useRef(false);

  useEffect(()=>{
    const c=new AbortController();
    request.current=c;
    setLoading(true);
    setError(null);
    Promise.allSettled([tests.list(c.signal),tests.history(c.signal)]).then(([list,history])=>{
      if(c.signal.aborted)return;
      if(list.status==='fulfilled')setItems(list.value);
      if(history.status==='fulfilled')setResults(history.value);
      if(list.status==='rejected'||history.status==='rejected')setError('Chargement incomplet. Réessayez pour actualiser la liste.');
      setLoading(false);
    });
    return ()=>request.current?.abort();
  },[tests,attempt]);

  function close(){
    if(pending.current)return;
    setResult(undefined);
    setForm(undefined);
    setError(null);
    retry(n=>n+1);
  }
  useEffect(()=>{
    if(!result&&!form)return;
    const sub=BackHandler.addEventListener('hardwareBackPress',()=>{close();return true;});
    return ()=>sub.remove();
  },[result,form]);

  async function start(slug:string){
    request.current?.abort();
    const c=new AbortController();
    request.current=c;
    setLoading(true);
    setError(null);
    try{
      const next=await tests.load(slug,c.signal);
      if(!c.signal.aborted)setForm(next);
    }catch{
      if(!c.signal.aborted)setError('Impossible d’ouvrir le questionnaire.');
    }finally{
      if(!c.signal.aborted)setLoading(false);
    }
  }

  async function submit(answers:ReadonlyMap<number,number>){
    if(!form||pending.current)return;
    pending.current=true;
    setSaving(true);
    setError(null);
    try{
      const saved=await tests.submit(form,answers);
      setForm(undefined);
      setResult(saved);
      setResults(old=>[saved,...old.filter(r=>r.id!==saved.id)]);
    }catch{
      setError('Enregistrement non confirmé. Vérifiez votre historique avant de réessayer.');
    }finally{
      pending.current=false;
      setSaving(false);
    }
  }

  async function shareResult(shared:boolean){
    if(!result||pending.current)return;
    pending.current=true;
    setSaving(true);
    setError(null);
    try{
      const saved={...result,visibility:await visibility('result',result.id,shared)};
      setResult(saved);
      setResults(old=>old.map(r=>r.id===saved.id?saved:r));
    }catch{
      setError('Visibilité non confirmée. Revenez à votre historique pour actualiser.');
    }finally{pending.current=false;setSaving(false);}
  }
  if(result)return <ResultScreen busy={saving} error={error}
    onToggleShare={value=>confirmSharing('result',value,()=>void shareResult(value))} result={result} onFindProfessional={talk} onWritePage={write}
    onHelp={help} onBack={close}/>;
  if(form)return <QuestionScreen questionnaire={form} onSubmit={submit} onExit={close}
    onHelp={help} submitting={saving} error={error}/>;
  return <QuestionnairesScreen questionnaires={items} results={results} onStart={start}
    onOpenResult={id=>{if(!loading)setResult(results.find(r=>r.id===id));}}
    onBack={back} onSelectTab={tab} onHelp={help} loading={loading} error={error} onRetry={()=>retry(n=>n+1)}/>;
}
