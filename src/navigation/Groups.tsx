import {useEffect,useRef,useState} from 'react';
import {BackHandler} from 'react-native';
import type {TabKey} from '../components';
import {GroupScreen,GroupsScreen,type InvitedGroup} from '../screens/groups';
import type {createSupportGroups,createGroupDetail,createGroupExit} from '../services/supportGroups';
import type {createNotifications} from '../services/notifications';

export type GroupAccess={
  leave:ReturnType<typeof createGroupExit>;
  invited:ReturnType<typeof createSupportGroups>;
  detail:ReturnType<typeof createGroupDetail>;
  notices:ReturnType<typeof createNotifications>;
};
type Props={
  access:GroupAccess;
  profile:(signal?:AbortSignal)=>Promise<{displayName:string;usesPseudonym:boolean;userId?:string}>;
  edit:()=>void;
  revision:number;
  tab:(key:TabKey)=>void;
  back:()=>void;
  help:()=>void;
  directory:()=>void;
  left:(id:string)=>void;
  enter:(id:string,user:string,title:string,participants:{id:string;name:string}[])=>void;
};

export function Groups({access,profile,edit,revision,tab,back,help,directory,enter,left}:Props){
  const [groups,setGroups]=useState<InvitedGroup[]>([]);
  const [selected,select]=useState<InvitedGroup>();
  const [info,setInfo]=useState<{group:Awaited<ReturnType<GroupAccess['detail']>>;person:Awaited<ReturnType<Props['profile']>>;version:number}>();
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState<string|null>(null);
  const [attempt,retry]=useState(0);
  const pending=useRef(false);
  const [leaving,setLeaving]=useState(false);
  function close(){if(pending.current)return;if(selected)select(undefined);else back();}
  useEffect(()=>{
    const sub=BackHandler.addEventListener('hardwareBackPress',()=>{close();return true;});
    return ()=>sub.remove();
  },[selected,back]);
  useEffect(()=>{
    const c=new AbortController();
    const {signal}=c;
    setLoading(true);
    setInfo(undefined);
    setError(null);
    async function load(){
      if(selected){
        const [group,person]=await Promise.all([access.detail(selected,signal),profile(signal)]);
        if(!person.userId)throw Error('missing-account');
        if(!signal.aborted)setInfo({group,person,version:revision});
      }else{
        const notices=await access.notices.list(signal);
        if(signal.aborted)return;
        const items=await access.invited(notices,signal);
        if(!signal.aborted)setGroups(items);
      }
    }
    load().catch(()=>{
      if(!signal.aborted)setError(selected?'Impossible de vérifier l’accès à ce groupe.':'Invitations indisponibles.');
    }).finally(()=>{if(!signal.aborted)setLoading(false);});
    return ()=>c.abort();
  },[access,profile,revision,selected,attempt]);

  async function leave(){
    if(!selected||!info||pending.current)return;
    pending.current=true;
    setLeaving(true);
    try{
      await access.leave(selected.conversationId);
      left(selected.conversationId);
      setGroups(old=>old.filter(g=>g.conversationId!==selected.conversationId));
      select(undefined);
    }catch{
      setInfo(undefined);
      setError('Départ non confirmé. Actualisez le groupe pour vérifier votre accès.');
    }finally{pending.current=false;setLeaving(false);}
  }
  const common={loading,error,onRetry:()=>retry(n=>n+1),onBack:close};
  const current=info?.version===revision?info:undefined;
  if(selected)return <GroupScreen busy={leaving} onLeave={leave} onHelp={help} {...common} group={current?.group??null}
    displayName={current?.person.displayName??''} usesPseudonym={current?.person.usesPseudonym??false}
    onChangeName={edit} onEnter={()=>{
      if(current?.person.userId)enter(selected.conversationId,current.person.userId,current.group.title,current.group.participants);
    }}/>;
  return <GroupsScreen {...common} groups={groups} onOpen={id=>{
    setLoading(true);
    select(groups.find(g=>g.groupId===id));
  }} onFindProfessional={directory} onSelectTab={tab} onHelp={help}/>;
}
