import {useEffect,useState} from 'react';
import {requireOptionalNativeModule} from 'expo';
import {ReaderScreen,readerBlocks,type ReaderContent,type ReaderPage} from '../screens/resources';
import {loadDocument} from '../services/resourceFile';

type Renderer={render:(id:string,data:Uint8Array)=>Promise<ReaderPage[]>;discard:(id:string)=>Promise<void>};
const native=requireOptionalNativeModule<Renderer>('AmaniReader');
let serial=0;
type Props={check:(signal:AbortSignal)=>Promise<boolean>;title:string;link:string|null;text:string;back:()=>void;outside:()=>void;write:()=>void};

export function ResourceReader({check,title,link,text,back,outside,write}:Props){
  const [content,setContent]=useState<ReaderContent|null>(null);
  const [error,setError]=useState<string|null>(null);
  const [attempt,retry]=useState(0);
  useEffect(()=>{
    const id=String(++serial);
    const c=new AbortController();
    const timeout=setTimeout(()=>{c.abort();setError('Ouverture trop longue. Réessayez.');},45000);
    function clear(){void native?.discard(id).catch(()=>{});}
    async function read(){
      setError(null);
      setContent(null);
      if(!await check(c.signal)||c.signal.aborted)return;
      const file=link?await loadDocument(link,c.signal):{kind:'text' as const,text};
      if(c.signal.aborted)return;
      if(file.kind==='pdf'){
        if(!native)throw Error();
        const pages=await native.render(id,file.bytes);
        if(c.signal.aborted){clear();return;}
        setContent({kind:'pages',pages});
      }else setContent({kind:'article',blocks:readerBlocks(file.text)});
    }
    void read().catch(()=>{
      if(!c.signal.aborted)setError('Lecture impossible ici. Les PDF sont limités à 12 Mo et 24 pages.');
    }).finally(()=>clearTimeout(timeout));
    return ()=>{clearTimeout(timeout);c.abort();clear();};
  },[check,link,text,attempt]);
  return <ReaderScreen title={title} content={content} onBack={back} onWritePage={write}
    error={error} onRetry={()=>retry(n=>n+1)} onOpenOutside={link?outside:undefined}/>;
}
