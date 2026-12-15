import {createContext,useContext,type ReactNode} from 'react';
import {View} from 'react-native';

// A Modal owns a separate Android window, even when opened after locking.
export const LockPanel=createContext<ReactNode>(null);

export function PrivateWindow({children}:{children:ReactNode}){
  const panel=useContext(LockPanel);
  return <>
    <View style={{flex:1,display:panel?'none':'flex'}} pointerEvents={panel?'none':'auto'}
      importantForAccessibility={panel?'no-hide-descendants':'auto'}>
      {children}
    </View>
    {panel}
  </>;
}
