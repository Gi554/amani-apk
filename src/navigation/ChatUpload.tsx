import {useEffect,useRef,useState} from 'react';
import {Alert,AppState} from 'react-native';
import {File} from 'expo-file-system';
import {TextLink} from '../components';
import {attachmentTypes,describeAttachment,type SelectedFile} from '../services/messaging';

type Props={
  recipient:string;
  disabled:boolean;
  send:(file:SelectedFile)=>Promise<boolean>;
};

export function ChatUpload({recipient,disabled,send}:Props){
  const [file,select]=useState<File>();
  const [busy,setBusy]=useState(false);
  const active=useRef(false);
  const pending=useRef(false);
  const current=useRef({disabled,send});
  current.current={disabled,send};
  useEffect(()=>{
    active.current=true;
    return ()=>{active.current=false;};
  },[]);

  async function pick(){
    if(pending.current||disabled)return;
    pending.current=true;
    try{
      const choice=await File.pickFileAsync({mimeTypes:attachmentTypes});
      if(choice.canceled||!active.current)return;
      describeAttachment(choice.result);
      select(choice.result);
    }catch(e){
      const limit=e instanceof Error && /^too-large-(5|10|25)$/.exec(e.message);
      if(active.current)Alert.alert('Fichier indisponible',limit?
        'Pour ce format, choisissez un fichier de '+limit[1]+' Mo maximum.':
        'Choisissez une image, un PDF, un texte ou un fichier audio ou vidéo dont la taille est connue.');
    }finally{pending.current=false;}
  }

  function confirm(chosen:File){
    if(disabled||pending.current)return;
    const target=recipient;
    let snapshot:SelectedFile;
    let format:string;
    try{
      snapshot={uri:chosen.uri,type:chosen.type,size:chosen.size};
      format=describeAttachment(snapshot).extension.toUpperCase();
    }catch{select(undefined);Alert.alert('Choisissez à nouveau le fichier.');return;}
    Alert.alert('Envoyer à '+target+' ?',
      format+' · '+chosen.name+' · '+Math.ceil(snapshot.size/1024)+' Ko\nLe nom sera remplacé. Le contenu et les métadonnées du fichier resteront visibles. Votre brouillon ne sera pas envoyé.',
      [{text:'Retirer',onPress:()=>select(undefined)},{text:'Annuler',style:'cancel'},
       {text:'Envoyer',onPress:async()=>{
         if(!active.current||pending.current||AppState.currentState!=='active')return;
         if(current.current.disabled){Alert.alert('Attendez la fin de l’actualisation.');return;}
         pending.current=true;
         setBusy(true);
         try{
           if(chosen.size!==snapshot.size||chosen.type!==snapshot.type)throw Error();
           const sent=await current.current.send(snapshot);
           if(active.current&&!sent)Alert.alert('Envoi non confirmé','Vérifiez la discussion avant de réessayer.');
         }catch{
           if(active.current)Alert.alert('Le fichier a changé. Sélectionnez-le à nouveau.');
         }finally{
           pending.current=false;
           if(active.current){setBusy(false);select(undefined);}
         }
       }}],{cancelable:true});
  }
  return <TextLink label={busy?'Envoi du fichier…':file?'Vérifier la pièce jointe':'Joindre un fichier'}
    disabled={disabled||busy} onPress={()=>file?confirm(file):void pick()}/>;
}
