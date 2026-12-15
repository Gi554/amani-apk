import {useEffect,useRef,useState} from 'react';
import {Alert,BackHandler} from 'react-native';
import {Asset} from 'expo-asset';
import {File} from 'expo-file-system';
import {StorageAccessFramework as files,EncodingType} from 'expo-file-system/legacy';
import {getRandomValues} from 'expo-crypto';
import {fromByteArray} from 'base64-js';
import {JournalExportScreen,type JournalExportValues} from '../screens/journal';
import type {createJournalExport} from '../services/journalSelection';

type Props={collect:ReturnType<typeof createJournalExport>;back:()=>void};
export function JournalExport({collect,back}:Props){
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const pending=useRef<AbortController|null>(null);
  useEffect(()=>{
    const sub=BackHandler.addEventListener('hardwareBackPress',()=>!!pending.current);
    return ()=>{sub.remove();pending.current?.abort();};
  },[]);
  async function save({period,includeDays:voices,includeTexts:pages,password}:JournalExportValues){
    const range=period==='month'?'30':period==='quarter'?'3m':'all';
    if(pending.current)return;
    if(password.trim().length<10||new TextEncoder().encode(password).length>120){
      setMessage('Choisissez au moins 10 caractères et au maximum 120 octets.');return;
    }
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
      Alert.alert('PDF protégé enregistré dans le dossier choisi.');
    }catch(e){
      setMessage(e instanceof Error&&e.message==='empty-journal'?'Aucune entrée pour cette sélection.':
        'Export non confirmé. Vérifiez le dossier choisi avant de réessayer.');
    }finally{
      pending.current=null;setBusy(false);
    }
  }
  return <JournalExportScreen exporting={busy} onExport={save} error={message} onBack={()=>{if(!pending.current)back();}}/>;
}
