import {useEffect,useRef,useState} from 'react';
import {Alert,BackHandler} from 'react-native';
import {RequestsScreen} from '../screens/talk';
import type {TabKey} from '../components';
import type {createConnections} from '../services/connections';
type Service=ReturnType<typeof createConnections>;
type Item=Awaited<ReturnType<Service['list']>>[number];
type Props={
  service:Service;back:()=>void;directory:()=>void;help:()=>void;tab:(value:TabKey)=>void;
  me:string;open:(id:string,item:Item)=>void;
};
export function Requests({service,back,directory,help,tab,me,open}:Props){
  const [items,setItems]=useState<Item[]>([]);
  const [loading,setLoading]=useState(true);
  const [attempt,retry]=useState(0);
  const [busy,setBusy]=useState<number|null>(null);
  const [error,setError]=useState<string|null>(null);
  const running=useRef(false);
  const leave=()=>{if(!running.current)back();};
  useEffect(()=>{
    const sub=BackHandler.addEventListener('hardwareBackPress',()=>{leave();return true;});
    return ()=>sub.remove();
  },[back]);
  useEffect(()=>{
    const c=new AbortController();
    setLoading(true);
    setError(null);
    service.list(c.signal).then(rows=>{if(!c.signal.aborted)setItems(rows);})
      .catch(()=>{if(!c.signal.aborted)setError('Demandes indisponibles.');})
      .finally(()=>{if(!c.signal.aborted)setLoading(false);});
    return ()=>c.abort();
  },[service,attempt]);
  async function act(id:number,action:'message'|'cancel'|'close'){
    const item=items.find(r=>r.id===id);
    if(!item||running.current||loading)return;
    running.current=true;
    setBusy(id);
    setError(null);
    try{
      if(action==='message')open(await service.discussion(item,me),item);
      else{
        const saved=await service.change(item,action);
        setItems(old=>old.map(r=>r.id===id?saved:r));
      }
    }catch{
      setError(action==='message'?'Discussion indisponible. Actualisez vos demandes.':
        'Modification non confirmée. Actualisez vos demandes avant de réessayer.');
    }finally{running.current=false;setBusy(null);}
  }
  return <RequestsScreen requests={items} loading={loading} error={error} busyId={busy}
    onRetry={()=>{if(!running.current)retry(n=>n+1);}} onMessage={id=>void act(id,'message')}
    onClose={id=>void act(id,'close')} onCancel={id=>Alert.alert('Annuler cette demande ?',undefined,[
      {text:'Garder',style:'cancel'},{text:'Annuler la demande',onPress:()=>void act(id,'cancel')}
    ])} onBack={leave} onSelectTab={value=>{if(!running.current){back();tab(value);}}}
    onFindProfessional={directory} onHelp={help}/>;
}
