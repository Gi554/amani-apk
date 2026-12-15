export const supportedLanguages=['fr'] as const;
export type Language=typeof supportedLanguages[number];
export function languageOf(value:unknown):Language{
  return supportedLanguages.find(code=>code===value)??'fr';
}
export type Preferences={language:Language;theme:'system'|'dark'|'light';discreet:boolean;lock:boolean;blockScreenshots:boolean};
export function readPreferences(value:string|null):Preferences{
  if(value===null)return {language:'fr',theme:'system',discreet:true,lock:false,blockScreenshots:false};
  const p=JSON.parse(value);
  if(!p||!['system','dark','light'].includes(p.theme)||typeof p.discreet!=='boolean'||
    typeof p.lock!=='boolean'||typeof p.blockScreenshots!=='boolean')throw Error('invalid-settings');
  return {language:languageOf(p.language),theme:p.theme,discreet:p.discreet,lock:p.lock,blockScreenshots:p.blockScreenshots};
}
export function redact<T extends {title:string;message:string;createdAt:string|null;kind:string}>(row:T){
  return {...row,title:'Amani',message:'Vous avez une notification.',createdAt:null,kind:'PRIVATE'};
}
