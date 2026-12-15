import type {Preferences} from './devicePreferences';

// Android can snapshot the task before JS sees a background event.
export function protectWindow(prefs:Pick<Preferences,'lock'|'blockScreenshots'>){
  return prefs.lock||prefs.blockScreenshots;
}

// The Android PIN result can arrive just before Activity.onResume.
export async function confirmForeground(
  authenticate:()=>Promise<boolean>,
  active:()=>boolean,
  listen:(resume:()=>void)=>()=>void,
){
  if(!active()||!await authenticate())return false;
  if(active())return true;
  let unsubscribe=()=>{};
  let timeout:ReturnType<typeof setTimeout>|undefined;
  try{
    const resumed=await new Promise<boolean>(resolve=>{
      timeout=setTimeout(()=>resolve(false),750);
      const resume=()=>{if(active())resolve(true);};
      unsubscribe=listen(resume);
      resume();
    });
    return resumed&&active();
  }finally{
    clearTimeout(timeout);
    unsubscribe();
  }
}
