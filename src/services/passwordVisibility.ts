type Lifecycle={
  readonly currentState:string|null|undefined;
  addEventListener:(event:'change'|'blur',listener:()=>void)=>{remove():void};
};

// The Android notification shade can blur a window without backgrounding the app.
export function hideOnInterruption(app:Lifecycle,hide:()=>void){
  const change=app.addEventListener('change',hide);
  const blur=app.addEventListener('blur',hide);
  if(app.currentState!=='active')hide();
  return ()=>{change.remove();blur.remove();};
}
