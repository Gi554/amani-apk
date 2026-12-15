import type { MatchedProfessional } from '../screens/onboarding';

type Profile = {
  slug:string;
  name:string;
  specialty:string;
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
  return async (signal:AbortSignal):Promise<MatchedProfessional[]>=>{
    const profiles=await directory.list(signal);
    const selected=new Map<string,MatchedProfessional>();
    for(const p of profiles){
      if(!p.available||selected.has(p.slug)) continue;
      selected.set(p.slug,{
        id:p.slug,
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
