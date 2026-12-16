import {useEffect,useRef,useState} from 'react';
import {AppState} from 'react-native';
import {File} from 'expo-file-system';
import type {AttachmentPicker,AttachmentSource,PendingAttachment} from '../screens/talk';
import {attachmentTypes,attachmentSummary,type SelectedFile} from '../services/messaging';

type Selection={file:File;snapshot:SelectedFile;preview:PendingAttachment};

export function useChatUpload(disabled:boolean,send:(file:SelectedFile,available:()=>boolean)=>Promise<boolean>):AttachmentPicker{
  const [choice,select]=useState<Selection>();
  const [error,warn]=useState<string|null>(null);
  const active=useRef(false);
  const busy=useRef(false);
  const sequence=useRef(0);
  useEffect(()=>{
    active.current=true;
    return ()=>{active.current=false;};
  },[]);

  async function pick(source:AttachmentSource){
    if(busy.current||disabled||source==='camera')return;
    busy.current=true;
    warn(null);
    try{
      const mimeTypes=attachmentTypes.filter(type=>/^(image|video)\//.test(type)===(source==='photo'));
      const result=await File.pickFileAsync({mimeTypes});
      if(result.canceled||!active.current)return;
      const file=result.result;
      const snapshot={uri:file.uri,type:file.type,size:file.size};
      const preview=attachmentSummary(snapshot,file.name,String(++sequence.current));
      select({file,snapshot,preview});
    }catch(e){
      const limit=e instanceof Error && /^too-large-(5|10|25)$/.exec(e.message);
      if(active.current)warn(limit?'Pour ce format, choisissez un fichier de '+limit[1]+' Mo maximum.':
        'Fichier indisponible. Choisissez une image, un PDF, un texte ou un fichier audio ou vidéo dont la taille est connue.');
    }finally{busy.current=false;}
  }
  async function confirm(){
    if(!choice||disabled||busy.current||!active.current||AppState.currentState!=='active')return false;
    busy.current=true;
    const {file,snapshot}=choice;
    try{
      const available=()=>{
        try{
          if(file.size===snapshot.size&&file.type===snapshot.type&&file.uri===snapshot.uri)return true;
        }catch{/* Android may revoke access while the confirmation is open. */}
        if(active.current){select(undefined);warn('Fichier indisponible ou modifié. Sélectionnez-le à nouveau.');}
        return false;
      };
      const sent=await send(snapshot,available);
      if(sent&&active.current)select(undefined);
      return sent;
    }catch{
      if(active.current)warn('Envoi non confirmé. Vérifiez la discussion.');
      return false;
    }finally{busy.current=false;}
  }
  return {sources:['photo','document'],onPick:pick,pending:choice?.preview??null,
    onSend:confirm,onDiscard:()=>{if(!busy.current)select(undefined);},error};
}
