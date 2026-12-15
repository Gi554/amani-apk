import type {Answers} from '../navigation/orientation';
const topics:Record<Answers['needs'][number],RegExp>={
  anxiety:/\b(stress|anxiet\w*|anxieu\w*|angoisse\w*)\b/,
  grief:/\b(deuil|perte|bereavement)\b/,
  loneliness:/\b(solitude|isolement|loneliness)\b/,
  family:/\b(famill\w*|familia\w*|couple\w*|parental\w*|family)\b/,
  faith:/\b(foi|spiritu\w*|religieu\w*)\b/,
  self:/\b(confiance|estime|self esteem)\b/,
  sleep:/\b(sommeil|fatigue|insomnie|sleep)\b/,
  work:/\b(travail|pression|burn ?out|epuisement)\b/
};
const approaches:Record<Answers['styles'][number],RegExp>={
  listen:/\b(ecoute|listening)\b/,practical:/\b(outils|pratique\w*|concret\w*)\b/,
  clinical:/\b(psycholog\w*|psychotherap\w*|psychiatr\w*|clinique|therapeut\w*)\b/,
  spiritual:topics.faith,longterm:/\b(suivi|long terme|regulier\w*)\b/
};
function priority(p:Profile,answers?:Answers){
  if(!answers)return 0;
  const text=[p.specialty,p.bio,p.role].join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase().replace(/[_-]/g,' ');
  return answers.needs.filter(key=>topics[key].test(text)).length+
    answers.styles.filter(key=>approaches[key].test(text)).length;
}
import type { MatchedProfessional } from '../screens/onboarding';

type Profile = {
  slug:string;
  name:string;
  specialty:string;bio?:string;
  role:string;
  languages:readonly string[];
  avatarUrl:string|null;
  available:boolean;
};
type Directory = {list(signal?:AbortSignal):Promise<readonly Profile[]>};

function photo(source:string|null,origin:string) {
  if(!source) return null;
  try {
    const uri=new URL(source,origin);
    if(uri.protocol!=='https:'||uri.origin!==origin||uri.username||uri.password) return null;
    return uri.href;
  } catch {
    return null;
  }
}

/** No health data or answers are sent to the public directory. */
export function createOnboardingDirectory(directory:Directory,baseUrl:string){
  const {origin}=new URL(baseUrl);
  return async (signal:AbortSignal,answers?:Answers):Promise<(MatchedProfessional & {matched?:boolean})[]>=>{
    const profiles=await directory.list(signal);
    const selected=new Map<string,MatchedProfessional & {matched?:boolean}>();
    const ranked=profiles.map(p=>({p,weight:priority(p,answers)})).sort((a,b)=>b.weight-a.weight);
    for(const {p,weight} of ranked){
      if(!p.available||selected.has(p.slug)) continue;
      selected.set(p.slug,{
        id:p.slug,matched:weight>0,
        name:p.name,
        specialty:p.specialty,
        languages:p.languages.filter(Boolean).join(' · '),
        photoUrl:photo(p.avatarUrl,origin),
      });
      if(selected.size===3) break;
    }
    return [...selected.values()];
  };
}
