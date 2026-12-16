type Events={
  addEventListener:(event:'blur'|'focus',listener:()=>void)=>{remove:()=>void};
};

// Android may cover the window without changing AppState. Never resume the mic on focus.
export function watchVoiceFocus(events:Events,hold:()=>Promise<void>,pause:()=>void){
  let focused=true;
  let revision=0;
  const blur=events.addEventListener('blur',()=>{
    focused=false;
    revision++;
    pause();
    void hold();
  });
  const focus=events.addEventListener('focus',()=>{focused=true;});
  return {
    active:()=>focused,
    ticket(){
      const before=revision;
      return ()=>focused&&before===revision;
    },
    stop(){
      focused=false;
      revision++;
      blur.remove();
      focus.remove();
    }
  };
}
