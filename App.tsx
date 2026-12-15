import {createExportGate} from './src/services/exportGate';
import {ExportGate} from './src/navigation/usePrivateExport';
import {AppBoundary} from './src/components/AppBoundary';
import {LockPanel,PrivateWindow} from './src/components/PrivateWindow';
import {protectWindow,confirmForeground} from './src/services/deviceLock';
import {translation} from './src/services/languages';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Alert,AppState,Button,Keyboard,Modal,Text,View} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import * as storage from 'expo-secure-store';
import * as auth from 'expo-local-authentication';
import * as capture from 'expo-screen-capture';
import {ThemeProvider} from './src/theme';
import {PatientEntry,resetNavigation} from './src/navigation/PatientEntry';
import {readPreferences,type Preferences} from './src/services/devicePreferences';

const key='amani.device.v1';
const protect=(enabled:boolean)=>enabled?capture.preventScreenCaptureAsync(key):capture.allowScreenCaptureAsync(key);
export default function App(){
  return <AppBoundary onFailure={resetNavigation} fallback={retry=>(
    <View style={{flex:1,justifyContent:'center',padding:36,gap:22,backgroundColor:'#FFF9EE'}}>
      <Text accessibilityRole="header" style={{color:'#38225B',fontSize:24,fontWeight:'700'}}>
        Cet écran ne s’affiche plus.
      </Text>
      <Text style={{color:'#38225B',fontSize:17}}>
        Vous pouvez revenir à l’accueil. Si vous veniez d’envoyer une demande, vérifiez son état avant de recommencer.
      </Text>
      <Button color="#513789" title="Revenir à l’accueil" onPress={retry}/>
    </View>
  )}>
    <Application/>
  </AppBoundary>;
}

function Application(){
  const [prefs,setPrefs]=useState<Preferences>();
  const [locked,setLocked]=useState(true);
  const [opened,setOpened]=useState(false);
  const [failed,setFailed]=useState(false);
  const [attempt,retry]=useState(0);
  const busy=useRef(false);
  const copy=translation(prefs?.language).messages;
  const foreground=()=>AppState.currentState==='active';
  const [exportsGate]=useState(()=>createExportGate(foreground));
  const authenticate=()=>confirmForeground(async()=>(await auth.authenticateAsync({
    promptMessage:copy.access,cancelLabel:copy.cancel,disableDeviceFallback:false
  })).success,foreground,resume=>{
    const sub=AppState.addEventListener('change',resume);
    return ()=>sub.remove();
  });
  useEffect(()=>{
    let active=true;
    async function load(){
      const value=readPreferences(await storage.getItemAsync(key));
      if(protectWindow(value))await protect(true);
      if(active){
        setLocked(value.lock);
        setOpened(!value.lock);
        setPrefs(value);
      }
    }
    load().catch(()=>{if(active)setFailed(true);});
    return ()=>{active=false;};
  },[attempt]);
  useLayoutEffect(()=>{
    let needsUnlock=locked;
    exportsGate.allow(!needsUnlock&&foreground());
    const sub=AppState.addEventListener('change',state=>{
      if(state!=='active'&&prefs?.lock)needsUnlock=true;
      exportsGate.allow(state==='active'&&!needsUnlock);
      if(state!=='active'&&prefs?.lock){setLocked(true);Keyboard.dismiss();}
    });
    return ()=>sub.remove();
  },[prefs,locked,exportsGate]);
  async function unlock(){
    if(busy.current)return;
    busy.current=true;
    try{
      if(await authenticate()&&foreground()){setOpened(true);setLocked(false);}
      else if(foreground())Alert.alert(copy.remainsLocked,copy.unlockHint);
    }catch{Alert.alert(copy.unlockFailed);}
    finally{busy.current=false;}
  }
  async function change(patch:Partial<Preferences>){
    if(!prefs||busy.current)return;
    busy.current=true;
    const next={...prefs,...patch};
    const changing=protectWindow(next)!==protectWindow(prefs);
    try{
      if(next.lock!==prefs.lock&&!(await authenticate())){
        Alert.alert(copy.unchanged,copy.confirm);
        return;
      }
      if(changing)await protect(protectWindow(next));
      await storage.setItemAsync(key,JSON.stringify(next));
      if(next.lock&&!foreground())setLocked(true);
      if(prefs.lock&&!next.lock&&foreground())setLocked(false);
      setPrefs(next);
    }catch{
      if(changing)await protect(protectWindow(prefs)).catch(()=>setLocked(true));
      Alert.alert(copy.saveFailed);
    }finally{busy.current=false;}
  }
  const panel=locked?(
      <View style={{flex:1,justifyContent:'center',padding:36,gap:22,backgroundColor:'#FFF9EE'}}>
        <Text style={{color:'#38225B',fontSize:26,fontWeight:'700'}}>Amani</Text>
        {failed?<Button title={copy.retry} onPress={()=>{setFailed(false);retry(n=>n+1);}}/>:
          prefs?<Button color="#513789" title={copy.unlock} onPress={unlock}/>:null}
      </View>
  ):null;
  return <SafeAreaProvider>
    {prefs&&opened&&<ThemeProvider preference={prefs.theme}>
      <ExportGate.Provider value={exportsGate}><LockPanel.Provider value={panel}>
        <PrivateWindow>
          <PatientEntry prefs={prefs} change={change} hidden={locked}/>
        </PrivateWindow>
      </LockPanel.Provider></ExportGate.Provider>
    </ThemeProvider>}
    <Modal visible={locked} onRequestClose={()=>{}} animationType="none">
      {panel}
    </Modal>
  </SafeAreaProvider>;
}
