import * as notifications from 'expo-notifications';
import type {PushDevice} from '../services/pushRegistration';

export const androidPush:PushDevice={
  async channels(){
    const common={lockscreenVisibility:notifications.AndroidNotificationVisibility.SECRET,showBadge:false};
    await notifications.setNotificationChannelAsync('amani-updates',{
      ...common,name:'Activité',importance:notifications.AndroidImportance.DEFAULT
    });
    await notifications.setNotificationChannelAsync('amani-calls',{
      ...common,name:'Appels',importance:notifications.AndroidImportance.HIGH,sound:'default'
    });
  },
  async permission(prompt){
    const current=await notifications.getPermissionsAsync();
    if(current.granted||!prompt||!current.canAskAgain)return current.granted;
    return (await notifications.requestPermissionsAsync()).granted;
  },
  async token(){
    const value=await notifications.getDevicePushTokenAsync();
    if(value.type!=='android'||typeof value.data!=='string')throw Error('invalid-device');
    return value.data;
  },
  listen(replace){
    const sub=notifications.addPushTokenListener(value=>{
      if(value.type==='android'&&typeof value.data==='string')replace(value.data);
    });
    return ()=>sub.remove();
  },
  async clear(){
    await notifications.dismissAllNotificationsAsync();
    await notifications.unregisterForNotificationsAsync();
  }
};
