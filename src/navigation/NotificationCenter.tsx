import type {PushControl} from './usePush';
import {redact} from '../services/devicePreferences';
import {useEffect,useRef,useState} from 'react';
import {Alert} from 'react-native';
import {NotificationsScreen,NotificationSettingsScreen,type NotificationPreferences,type InboxItem} from '../screens/account';
import type {createNotifications} from '../services/notifications';
import type {createPreferences} from '../services/notificationPreferences';

type Props={pushControl?:PushControl;discreet:boolean;
  notices:ReturnType<typeof createNotifications>;
  preferences:ReturnType<typeof createPreferences>;
  settings:boolean;
  back:()=>void;
  configure:()=>void;
  agenda:()=>void;
  talk:()=>void;groups:()=>void;
  lock:(value:boolean)=>void;
};
export function NotificationCenter({pushControl,discreet,notices,preferences,settings,back,configure,agenda,talk,groups,lock}:Props){
  const [items,setItems]=useState<InboxItem[]>([]);
  const [choices,setChoices]=useState<NotificationPreferences|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState<string|null>(null);
  const [attempt,retry]=useState(0);
  const pending=useRef(false);
  useEffect(()=>{
    const c=new AbortController();
    setError(null);
    setLoading(true);
    const load=settings?preferences.load(c.signal).then(v=>{if(!c.signal.aborted)setChoices(v);})
      :notices.list(c.signal).then(v=>{if(!c.signal.aborted)setItems(v);});
    load.catch(()=>{if(!c.signal.aborted)setError('Chargement impossible.');})
      .finally(()=>{if(!c.signal.aborted)setLoading(false);});
    return ()=>c.abort();
  },[settings,attempt,preferences,notices]);

  async function run(action:()=>Promise<void>){
    if(loading||pending.current)return;
    pending.current=true;
    lock(true);
    setLoading(true);
    setError(null);
    try{await action();}
    catch{setError('Modification non confirmée. Actualisez pour vérifier.');}
    finally{pending.current=false;lock(false);setLoading(false);}
  }
  function open(id:number){
    const item=items.find(n=>n.id===id);
    if(!item)return;
    void run(async()=>{
      if(!item.read){
        const saved=await notices.markRead(id);
        setItems(old=>old.map(n=>n.id===id?saved:n));
      }
      if(item.kind.startsWith('APPOINTMENT'))agenda();
      else if(item.kind.startsWith('SUPPORT_GROUP'))groups();
      else if(item.kind==='MESSAGE')talk();
      else Alert.alert(item.title||'Notification',item.message);
    });
  }
  const common={error,onRetry:()=>retry(n=>n+1),onBack:back};
  if(settings)return <NotificationSettingsScreen {...common} pushControl={pushControl} preferences={choices} saving={loading}
    onChange={value=>void run(async()=>setChoices(await preferences.change(value)))}/>;
  return <NotificationsScreen {...common} items={discreet?items.map(redact):items} loading={loading} onOpen={open}
    onOpenSettings={()=>{if(!pending.current)configure();}}
    onMarkAllRead={()=>void run(async()=>{await notices.markAllRead();retry(n=>n+1);})}/>;
}
