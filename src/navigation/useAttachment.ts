import {useEffect,useRef} from 'react';
import {Alert,AppState} from 'react-native';
import {Directory,File,Paths} from 'expo-file-system';
import type {createAttachment} from '../services/attachment';

const folder=new Directory(Paths.cache,'amani-chat-preview');
function purge(){
  try{if(folder.exists)folder.delete();}catch{/* Retry when opening a conversation. */}
}

export function useAttachment(load:ReturnType<typeof createAttachment>,conversation:string){
  const pending=useRef<AbortController|null>(null);
  const mounted=useRef(false);
  useEffect(()=>{
    mounted.current=true;
    purge();
    const sub=AppState.addEventListener('change',state=>{
      if(state==='active')purge();
      else pending.current?.abort();
    });
    return ()=>{mounted.current=false;pending.current?.abort();sub.remove();purge();};
  },[conversation]);

  async function preview(id:string){
    if(pending.current||!mounted.current)return;
    const c=new AbortController();
    pending.current=c;
    const timeout=setTimeout(()=>c.abort(),30000);
    try{
      const {bytes,mime,extension}=await load(conversation,id,c.signal);
      if(c.signal.aborted||AppState.currentState!=='active')return;
      purge();
      folder.create({idempotent:true});
      const file=new File(folder,'piece-'+Date.now()+'.'+extension);
      file.create();
      file.write(bytes);
      if(!await file.canPreview({mimeType:mime})||c.signal.aborted)throw Error('unsupported');
      await file.preview({mimeType:mime});
    }catch(e){
      purge();
      if(mounted.current&&AppState.currentState==='active'){
        Alert.alert('Ouverture impossible',e instanceof Error&&e.message==='unsupported'?
          'Ce format ou son lecteur est indisponible.':'Vérifiez la connexion et réessayez. Taille maximale de 32 Mo.');
      }
    }finally{clearTimeout(timeout);pending.current=null;}
  }
  return (id:string)=>Alert.alert('Ouvrir la pièce jointe ?',
    'Une application de votre téléphone pourra lire le fichier et en garder une copie. Choisissez un lecteur de confiance.',
    [{text:'Annuler',style:'cancel'},{text:'Ouvrir',onPress:()=>void preview(id)}]);
}
