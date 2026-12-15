// Register a language only once its screens and accessibility labels are ready.
type Messages={
  unlock:string; retry:string; cancel:string; access:string;
  remainsLocked:string; unlockHint:string; unlockFailed:string;
  unchanged:string; confirm:string; saveFailed:string; offline:string;
};
type Translation={label:string;messages:Messages};
const translations={
  fr:{label:'Français',messages:{
    unlock:'Déverrouiller',retry:'Réessayer',cancel:'Annuler',access:'Accéder à Amani',
    remainsLocked:'Amani reste verrouillée',unlockHint:'Utilisez le code ou l’empreinte du téléphone.',
    unlockFailed:'Déverrouillage indisponible',unchanged:'Réglage inchangé',
    confirm:'Confirmez avec le code ou l’empreinte du téléphone.',
    saveFailed:'Impossible de conserver ce réglage.',offline:'Vérifiez votre connexion et réessayez.',
  }},
} satisfies Record<Language,Translation>;
import {languageOf,type Language} from './devicePreferences';
export {languageOf,type Language};
export const languages=Object.entries(translations).map(([value,{label}])=>({value,label}));

export function translation(value:unknown){return translations[languageOf(value)];}
