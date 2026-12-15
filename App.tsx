import {useEffect,useRef,useState} from 'react';
import {Alert,AppState,Button,Modal,Text,View} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import * as storage from 'expo-secure-store';
import * as auth from 'expo-local-authentication';
import * as capture from 'expo-screen-capture';
import {ThemeProvider} from './src/theme';
import {PatientEntry} from './src/navigation/PatientEntry';
import {readPreferences,type Preferences} from './src/services/devicePreferences';

const key='amani.device.v1';
const protect=(enabled:boolean)=>enabled?capture.preventScreenCaptureAsync(key):capture.allowScreenCaptureAsync(key);
const authenticate=async()=>(await auth.authenticateAsync({
  promptMessage:'Accéder à Amani',cancelLabel:'Annuler',disableDeviceFallback:false
})).success;

export default function App(){
  const [prefs,setPrefs]=useState<Preferences>();
  const [locked,setLocked]=useState(true);
  const [opened,setOpened]=useState(false);
  const [failed,setFailed]=useState(false);
  const [attempt,retry]=useState(0);
  const busy=useRef(false);
  useEffect(()=>{
    let active=true;
    async function load(){
      const value=readPreferences(await storage.getItemAsync(key));
      if(value.blockScreenshots)await protect(true);
      if(active){
        setLocked(value.lock);
        setOpened(!value.lock);
        setPrefs(value);
      }
    }
    load().catch(()=>{if(active)setFailed(true);});
    return ()=>{active=false;};
  },[attempt]);
  useEffect(()=>{
    const sub=AppState.addEventListener('change',state=>{
      if(state==='background'&&prefs?.lock)setLocked(true);
    });
    return ()=>sub.remove();
  },[prefs]);
  async function unlock(){
    if(busy.current)return;
    busy.current=true;
    try{
      if(await authenticate()){setOpened(true);setLocked(false);}
      else Alert.alert('Amani reste verrouillée','Utilisez le code ou l’empreinte du téléphone.');
    }catch{Alert.alert('Déverrouillage indisponible');}
    finally{busy.current=false;}
  }
  async function change(patch:Partial<Preferences>){
    if(!prefs||busy.current)return;
    busy.current=true;
    const next={...prefs,...patch};
    const changing=next.blockScreenshots!==prefs.blockScreenshots;
    try{
      if(next.lock!==prefs.lock&&!(await authenticate())){
        Alert.alert('Réglage inchangé','Confirmez avec le code ou l’empreinte du téléphone.');
        return;
      }
      if(changing)await protect(next.blockScreenshots);
      await storage.setItemAsync(key,JSON.stringify(next));
      setPrefs(next);
    }catch{
      if(changing)await protect(prefs.blockScreenshots).catch(()=>setLocked(true));
      Alert.alert('Impossible de conserver ce réglage.');
    }finally{busy.current=false;}
  }
  return <SafeAreaProvider>
    {prefs&&opened&&<ThemeProvider preference={prefs.theme}>
      <PatientEntry prefs={prefs} change={change} hidden={locked}/>
    </ThemeProvider>}
    <Modal visible={locked} onRequestClose={()=>{}} animationType="none">
      <View style={{flex:1,justifyContent:'center',padding:36,gap:22,backgroundColor:'#FFF9EE'}}>
        <Text style={{color:'#38225B',fontSize:26,fontWeight:'700'}}>Amani</Text>
        {failed?<Button title="Réessayer" onPress={()=>{setFailed(false);retry(n=>n+1);}}/>:
          prefs?<Button color="#513789" title="Déverrouiller" onPress={unlock}/>:null}
      </View>
    </Modal>
  </SafeAreaProvider>;
}
