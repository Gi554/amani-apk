import {useEffect,useRef,useState} from 'react';
import {Alert} from 'react-native';
import {StorageAccessFramework as files} from 'expo-file-system/legacy';
import {DataScreen} from '../screens/account';
import type {createAccountData} from '../services/accountData';

type Props={
  api:ReturnType<typeof createAccountData>;
  back:()=>void;
  lock:(busy:boolean)=>void;
  removed:()=>Promise<void>;
};
export function PersonalData({api,back,lock,removed}:Props){
  const [busy,setBusy]=useState<'copy'|'erase'>();
  const [problem,setProblem]=useState<string|null>(null);
  const [deletion,setDeletion]=useState<'wrong-password'|'unavailable'|null>(null);
  const pending=useRef(false);
  const [controller]=useState(()=>new AbortController());
  useEffect(()=>()=>controller.abort(),[controller]);
  async function run(kind:'copy'|'erase',password=''){
    if(pending.current||controller.signal.aborted)return;
    pending.current=true;
    lock(true);
    setBusy(kind);
    setProblem(null);
    setDeletion(null);
    try{
      if(kind==='copy'){
        const saved=await api.copy(async contents=>{
          const folder=await files.requestDirectoryPermissionsAsync();
          if(!folder.granted||controller.signal.aborted)return false;
          const uri=await files.createFileAsync(folder.directoryUri,'amani-'+Date.now(),'application/json');
          await files.writeAsStringAsync(uri,contents);
          return true;
        },controller.signal);
        if(saved)Alert.alert('Copie enregistrée','Le fichier JSON est dans le dossier choisi.');
      }else{
        const result=await api.erase(password);
        if(result==='wrong-password')setDeletion(result);
        else await removed();
      }
    }catch{
      if(kind==='copy')setProblem('Copie non confirmée. Vérifiez le dossier choisi.');
      else setDeletion('unavailable');
    }finally{pending.current=false;lock(false);setBusy(undefined);}
  }
  return <DataScreen onBack={back} exporting={busy==='copy'} deleting={busy==='erase'}
    exportError={problem} deleteError={deletion} onDelete={password=>void run('erase',password)}
    onExport={()=>Alert.alert('Copie personnelle non chiffrée',
      'Le fichier JSON contient vos données privées. Choisissez un dossier personnel qui ne se synchronise pas avec un espace partagé.',
      [{text:'Annuler',style:'cancel'},{text:'Choisir le dossier',onPress:()=>void run('copy')}])}/>;
}
