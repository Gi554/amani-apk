import {whileActive} from '../services/whileActive';
import {syncNotices} from '../services/noticeSync';
import {notificationAccess,notificationTarget} from '../services/notificationAccess';
import {AmaniText,Button,Sheet} from '../components';
import type {PushControl} from './usePush';
import {redact} from '../services/devicePreferences';
import {useEffect,useRef,useState} from 'react';
import {AppState} from 'react-native';
import {NotificationsScreen,NotificationSettingsScreen,type NotificationPreferences,type InboxItem} from '../screens/account';
import type {createNotifications} from '../services/notifications';
import type {createPreferences} from '../services/notificationPreferences';

type Props={visible:boolean;onNotice:(notify:()=>void)=>()=>void;pushControl?:PushControl;discreet:boolean;
  notices:ReturnType<typeof createNotifications>;
  preferences:ReturnType<typeof createPreferences>;
  settings:boolean;
  back:()=>void;
  configure:()=>void;
  agenda:()=>void;
  talk:()=>void;groups:()=>void;
  lock:(value:boolean)=>void;
};
export function NotificationCenter({visible,onNotice,pushControl,discreet,notices,preferences,settings,back,configure,agenda,talk,groups,lock}:Props){
  const [items,setItems]=useState<InboxItem[]>([]);
  const [choices,setChoices]=useState<NotificationPreferences|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState<string|null>(null);
  const [attempt,retry]=useState(0);
  const [access]=useState(notificationAccess);
  const [selected,select]=useState<InboxItem>();
  const [detail,reveal]=useState<InboxItem>();
  useEffect(()=>{
    const sub=AppState.addEventListener('change',state=>{
      if(state==='active')return;
      access.invalidate();select(undefined);reveal(undefined);
    });
    return ()=>{access.invalidate();sub.remove();};
  },[access]);
  const pending=useRef(false);
  const sync=useRef<ReturnType<typeof syncNotices>|null>(null);
  useEffect(()=>{
    if(!visible)return;
    if(!settings)return whileActive(AppState,()=>{
      setError(null);
      setLoading(true);
      const watch=syncNotices(onNotice,notices.list,rows=>{
        setItems(rows);setLoading(false);
        setError(old=>old==='Chargement impossible.'?null:old);
      },()=>{setError('Chargement impossible.');setLoading(false);},()=>pending.current);
      sync.current=watch;
      return ()=>{watch.stop();sync.current=null;};
    });
    const c=new AbortController();
    setError(null);
    setLoading(true);
    const load=preferences.load(c.signal).then(v=>{if(!c.signal.aborted)setChoices(v);});
    load.catch(()=>{if(!c.signal.aborted)setError('Chargement impossible.');})
      .finally(()=>{if(!c.signal.aborted)setLoading(false);});
    return ()=>c.abort();
  },[settings,attempt,preferences,notices,visible,onNotice]);

  async function run(action:()=>Promise<void>){
    if(loading||pending.current)return;
    pending.current=true;
    sync.current?.beforeWrite();
    lock(true);
    setLoading(true);
    setError(null);
    try{await action();}
    catch{setError('Modification non confirmée. Actualisez pour vérifier.');}
    finally{pending.current=false;sync.current?.afterWrite();lock(false);setLoading(false);}
  }
  function open(id:number){
    const item=items.find(n=>n.id===id);
    if(!item||loading||pending.current||AppState.currentState!=='active')return;
    if(discreet){select(item);return;}
    display(item);
  }
  function display(item:InboxItem){
    select(undefined);
    if(AppState.currentState!=='active')return;
    const valid=access.request();
    const id=item.id;
    void run(async()=>{
      if(!item.read){
        const saved=await notices.markRead(id);
        setItems(old=>old.map(n=>n.id===id?saved:n));
      }
      if(!valid()||AppState.currentState!=='active')return;
      const target=notificationTarget(item.kind);
      if(target==='agenda')agenda();
      else if(target==='groups')groups();
      else if(target==='talk')talk();
      else reveal(item);
    });
  }
  const common={error,onRetry:()=>retry(n=>n+1),onBack:back};
  if(settings)return <NotificationSettingsScreen {...common} pushControl={pushControl} preferences={choices} saving={loading}
    onChange={value=>void run(async()=>setChoices(await preferences.change(value)))}/>;
  return <><NotificationsScreen {...common} items={discreet?items.map(redact):items} loading={loading} onOpen={open}
    onOpenSettings={()=>{if(!pending.current)configure();}}
    onMarkAllRead={()=>void run(async()=>{await notices.markAllRead();retry(n=>n+1);})}/>
    {selected&&<Sheet visible title="Ouvrir cette notification ?" onClose={()=>select(undefined)}>
      <AmaniText>Des informations personnelles pourront apparaître à l’écran.</AmaniText>
      <Button label="Ouvrir" onPress={()=>display(selected)}/>
      <Button label="Annuler" variant="outline" onPress={()=>select(undefined)}/>
    </Sheet>}
    {detail&&<Sheet visible title={detail.title||'Notification'} onClose={()=>reveal(undefined)}>
      <AmaniText>{detail.message}</AmaniText>
      <Button label="Fermer" onPress={()=>reveal(undefined)}/>
    </Sheet>}
  </>;
}
