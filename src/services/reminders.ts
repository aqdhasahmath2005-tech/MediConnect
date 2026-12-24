import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { localDateTime } from '../utils/validation';
Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner:true, shouldShowList:true, shouldPlaySound:true, shouldSetBadge:false }) });
export async function scheduleReminder(label:string,date:string,time:string):Promise<string|null> {
  if (Platform.OS==='web') return null;
  try {
    if (Platform.OS==='android') await Notifications.setNotificationChannelAsync('appointments',{name:'Appointment reminders',importance:Notifications.AndroidImportance.HIGH});
    let granted = (await Notifications.getPermissionsAsync()).granted;
    if (!granted) granted=(await Notifications.requestPermissionsAsync()).granted;
    if (!granted) return null;
    const when=localDateTime(date,time).getTime();
    const reminderAt=when-(when-Date.now()>25*3600000 ? 24*3600000 : 60*60000);
    if (reminderAt<Date.now()+15000) return null;
    return Notifications.scheduleNotificationAsync({content:{title:'MediConnect appointment reminder',body:`${label} · ${date} at ${time}. Check your saved appointments in MediConnect.`,sound:'default'},trigger:{type:Notifications.SchedulableTriggerInputTypes.DATE,date:new Date(reminderAt),channelId:'appointments'}});
  } catch { return null; } // Denied permissions or platform delivery restrictions must not break booking.
}
export async function cancelReminder(notificationId:string|null):Promise<void> {
  if(!notificationId || Platform.OS==='web')return;
  try {await Notifications.cancelScheduledNotificationAsync(notificationId);} catch { /* may already have fired */ }
}


/** Fire on explicit patient actions, e.g. successful booking or profile save.
 * Never let permission denial or notification API failure undo a saved record.
 * The durable in-app inbox is independently persisted in SQLite.
 */
export async function notifyAfterAction(title:string,body:string):Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('updates', {
        name: 'Booking and account updates', importance: Notifications.AndroidImportance.HIGH,
      });
    }
    const permissions = await Notifications.getPermissionsAsync();
    const granted = permissions.granted || (permissions.canAskAgain &&
      (await Notifications.requestPermissionsAsync()).granted);
    if (!granted) return false;
    await Notifications.scheduleNotificationAsync({
      content: {title, body, sound:'default'},
      trigger: null,
    });
    return true;
  } catch (err) {
    console.warn('Local notification unavailable', err);
    return false;
  }
}
