import {useEffect,useRef,useState} from 'react';
import {BackHandler} from 'react-native';
import {Asset} from 'expo-asset';
import {File} from 'expo-file-system';
import {StorageAccessFramework as files,EncodingType} from 'expo-file-system/legacy';
import {getRandomValues} from 'expo-crypto';
import {fromByteArray} from 'base64-js';
import {AmaniText,Band,Button,ChoiceList,Notice,Screen,SwitchRow,TextField,TopBar} from '../components';
import {spacing} from '../theme';
import type {createJournalExport,Options} from '../services/journalSelection';

const periods=[
  {value:'30',label:'30 derniers jours'},
  {value:'3m',label:'3 derniers mois'},
  {value:'all',label:'Tout le carnet'}
] as const;
type Props={collect:ReturnType<typeof createJournalExport>;back:()=>void};
export function JournalExport({collect,back}:Props){
  const [range,setRange]=useState<Options['range']>('30');
  const [voices,setVoices]=useState(true);
  const [pages,setPages]=useState(false);
  const [password,setPassword]=useState('');
  const [repeat,setRepeat]=useState('');
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const pending=useRef<AbortController|null>(null);
  useEffect(()=>{
    const sub=BackHandler.addEventListener('hardwareBackPress',()=>!!pending.current);
    return ()=>{sub.remove();pending.current?.abort();};
  },[]);
  async function save(){
    if(pending.current)return;
    if(password.trim().length<10||new TextEncoder().encode(password).length>120){
      setMessage('Choisissez au moins 10 caractères et au maximum 120 octets.');return;
    }
    if(password!==repeat){setMessage('Les mots de passe ne correspondent pas.');return;}
    const controller=new AbortController();
    pending.current=controller;
    setBusy(true);setMessage('');
    try{
      const entries=await collect({range,voices,pages},controller.signal);
      if(controller.signal.aborted)return;
      const asset=await Asset.fromModule(require('../assets/fonts/Andika-Regular.ttf')).downloadAsync();
      if(!asset.localUri)throw Error('missing-font');
      if(!globalThis.crypto?.getRandomValues){
        const provider=globalThis.crypto??{};
        Object.defineProperty(provider,'getRandomValues',{value:getRandomValues});
        if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:provider});
      }
      const {journalPdf}=await import('../services/journalPdf');
      const bytes=await journalPdf(entries,password,await new File(asset.localUri).bytes());
      if(controller.signal.aborted)return;
      const folder=await files.requestDirectoryPermissionsAsync();
      if(!folder.granted||controller.signal.aborted)return;
      const uri=await files.createFileAsync(folder.directoryUri,'carnet-'+Date.now(),'application/pdf');
      await files.writeAsStringAsync(uri,fromByteArray(bytes),{encoding:EncodingType.Base64});
      setMessage('PDF protégé enregistré dans le dossier choisi.');
    }catch(e){
      setMessage(e instanceof Error&&e.message==='empty-journal'?'Aucune entrée pour cette sélection.':
        'Export non confirmé. Vérifiez le dossier choisi avant de réessayer.');
    }finally{
      setPassword('');setRepeat('');pending.current=null;setBusy(false);
    }
  }
  return <Screen>
    <Band top color="palm" style={{gap:spacing.md}}>
      <TopBar onBack={()=>{if(!pending.current)back();}}/>
      <AmaniText variant="title">Emporter mon carnet</AmaniText>
      <AmaniText>Le PDF sera protégé par votre mot de passe. Gardez-le en lieu sûr, Amani ne pourra pas le retrouver.</AmaniText>
    </Band>
    <Band bottom grow style={{gap:spacing.md}}>
      <ChoiceList accessibilityLabel="Période" options={periods} selected={range} onSelect={v=>{if(!busy)setRange(v);}}/>
      <SwitchRow label="Les voix du jour" description="Les quatre mesures, sans les notes" value={voices} onChange={setVoices} disabled={busy}/>
      <SwitchRow label="Les pages écrites" description="Inclure le texte intégral de vos pages" value={pages} onChange={setPages} disabled={busy}/>
      <TextField password label="Mot de passe du PDF" value={password} onChangeText={value=>{if(!busy)setPassword(value);}}
        autoComplete="off" autoCapitalize="none" maxLength={120}/>
      <TextField password label="Confirmer le mot de passe" value={repeat} onChangeText={value=>{if(!busy)setRepeat(value);}}
        autoComplete="off" autoCapitalize="none" maxLength={120}/>
      {!!message&&<Notice message={message}/>}
      <Button label="Créer le PDF" onPress={save} loading={busy} disabled={busy||(!pages&&!voices)}/>
    </Band>
  </Screen>;
}
