import {usePlayback} from './usePlayback';
import {hostedResource,loadResourceFile} from '../services/resourceFile';
import {StringActivity} from './StringActivity';
import {useEffect,useState} from 'react';
import {Alert,BackHandler,Linking} from 'react-native';
import type {TabKey} from '../components';
import {BreatheScreen,BreathingScreen,UntangleScreen} from '../screens/breathe';
import {ResourcesScreen,ResourceScreen} from '../screens/resources';
import type {createResources} from '../services/resources';
import {resourceLink} from '../adapters/resourceLink';

type Library=ReturnType<typeof createResources>;
type Item=Awaited<ReturnType<Library['detail']>>;
type Props={library:Library;tab:(tab:TabKey)=>void;help:()=>void;write:()=>void};
type Activity='breath'|'strings'|'untangle'|'library'|number;
const display=(item:Item)=>({...item,openable:!!resourceLink(item)});

export function BreatheFlow({library,tab,help,write}:Props){
  const [activity,open]=useState<Activity>();
  const [list,setList]=useState<Item[]>([]);
  const [item,setItem]=useState<Item>();
  const [ids,setIds]=useState<number[]>();
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState<string|null>(null);
  const [busy,setBusy]=useState(false);
  const [attempt,retry]=useState(0);
  const link=item&&item.id===activity?resourceLink(item):null;
  const inlineAudio=!!link&&hostedResource(link)&&(item?.kind==='AUDIO'||item?.kind==='PODCAST');
  const audio=usePlayback(String(activity),async(id,signal)=>{
    if(!inlineAudio||!link||id!==String(activity))throw Error('not-audio');
    return loadResourceFile(link,signal);
  },!inlineAudio);
  const done=()=>open(undefined);
  function back(){
    if(!busy)open(typeof activity==='number'?'library':undefined);
  }
  useEffect(()=>{
    if(activity===undefined)return;
    const sub=BackHandler.addEventListener('hardwareBackPress',()=>{back();return true;});
    return ()=>sub.remove();
  },[activity,busy]);
  useEffect(()=>{
    if(activity!=='library'&&typeof activity!=='number')return;
    const c=new AbortController();
    setLoading(true);
    setError(null);
    setIds(undefined);
    const content=activity==='library'?library.list(c.signal):library.detail(activity,c.signal);
    Promise.allSettled([content,library.favorites(c.signal)]).then(([data,favorites])=>{
      if(c.signal.aborted)return;
      if(favorites.status==='fulfilled')setIds(favorites.value);
      else setError('Favoris indisponibles. Revenez à la liste pour actualiser.');
      if(data.status==='rejected')setError('Contenu indisponible.');
      else if(Array.isArray(data.value))setList(data.value);
      else setItem(data.value);
      setLoading(false);
    });
    return ()=>c.abort();
  },[activity,library,attempt]);

  async function toggle(){
    if(!item||!ids||busy)return;
    setBusy(true);
    setError(null);
    try{
      const active=await library.toggle(item.id);
      const rest=ids.filter(id=>id!==item.id);
      setIds(active?[...rest,item.id]:rest);
    }catch{
      setError('Modification non confirmée. Revenez à la liste pour vérifier vos favoris.');
      setIds(undefined);
    }finally{setBusy(false);}
  }
  function launch(){
    const link=item&&resourceLink(item);
    if(!link)return;
    Alert.alert('Ouvrir dans une autre application ?',new URL(link).hostname,[
      {text:'Annuler',style:'cancel'},
      {text:'Ouvrir',onPress:()=>void Linking.openURL(link).catch(()=>setError('Ouverture impossible.'))}
    ]);
  }
  const common={loading,error,onRetry:()=>retry(n=>n+1),onBack:back};
  if(activity==='breath')return <BreathingScreen onDone={done}/>;
  if(activity==='strings')return <StringActivity onDone={done}/>;
  if(activity==='untangle')return <UntangleScreen onDone={done}/>;
  if(activity==='library')return <ResourcesScreen {...common} resources={list.map(display)}
    favoriteIds={ids??[]} onOpen={id=>{setItem(undefined);setLoading(true);open(id);}} onSelectTab={tab} onHelp={help}/>;
  if(typeof activity==='number')return <ResourceScreen {...common} resource={item?display(item):null}
    favorite={ids?.includes(activity)??false} onToggleFavorite={toggle} busy={busy||!ids}
    playback={inlineAudio?audio.playbackOf(String(activity)):undefined}
    onOpen={launch} opensOutside onWritePage={write}/>;
  return <BreatheScreen onBreathe={()=>open('breath')} onStrings={()=>open('strings')}
    onUntangle={()=>open('untangle')} onOpenResources={()=>open('library')} onSelectTab={tab} onHelp={help}/>;
}
