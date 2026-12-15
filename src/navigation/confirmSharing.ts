import {Alert} from 'react-native';
import type {RecordType} from '../services/visibility';

export function confirmSharing(kind:RecordType,shared:boolean,send:()=>void){
  if(!shared){send();return;}
  const content=kind==='day'
    ? 'Les quatre mesures, les émotions et le contexte de cette journée seront visibles. Votre note reste privée.'
    : 'Les réponses, les scores et l’interprétation de ce questionnaire seront visibles.';
  Alert.alert('Partager avec tous vos accompagnants ?',
    content+' Les spécialistes et bénévoles ayant un lien autorisé avec vous pourront les consulter, y compris ceux qui vous accompagneront plus tard. Vous pouvez retirer ce partage à tout moment.',
    [{text:'Annuler',style:'cancel'},{text:'Partager',onPress:send}]);
}
