import React, {useCallback, useEffect, useState} from 'react';
import {Alert, Pressable, Text, View} from 'react-native';
import {useSQLiteContext} from 'expo-sqlite';
import {useApp} from '../context/AppContext';
import {deleteLocalAccount, inspectStorage, listBookings, type StorageSummary} from '../db/database';
import {cancelReminder, notifyAfterAction} from '../services/reminders';
import {Button, Card, Heading, Icon, Page, Topbar, s} from '../components/UI';
import {C} from '../theme';

const labels:Record<string,string> = {
  users:'Local patient accounts', hospitals:'Care centres', doctors:'Doctors',
  services:'Lab tests and packages', bookings:'Appointments',
  medical_history:'Medical notes', notifications:'Inbox messages', support_tickets:'Local support requests',
};
export default function StorageScreen() {
  const db = useSQLiteContext();
  const {user, back, logout, refresh} = useApp();
  const [result, setResult] = useState<StorageSummary|null>(null);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try { setResult(await inspectStorage(db,user.id)); }
    catch(e) { Alert.alert('Database check failed',e instanceof Error?e.message:'Please try again.'); }
    finally { setLoading(false); }
  },[db,user?.id]);
  useEffect(()=>{void load();},[load]);
  const healthy = result?.integrity==='ok' && result?.foreignKeyErrors===0;

  async function erase() {
    if (!user) return;
    try {
      const bookings = await listBookings(db,user.id);
      // Cancel pending OS reminders before deleting the rows that hold their IDs.
      for (const b of bookings) await cancelReminder(b.notification_id);
      await deleteLocalAccount(db,user.id);
      await logout();
      refresh();
    } catch(e) { Alert.alert('Cannot erase account',e instanceof Error?e.message:'Try again.'); }
  }
  function confirmErase() {
    Alert.alert('Erase local account?',
      'This permanently deletes your local profile, bookings, notes, messages and saved support requests from this device. This cannot be undone.',[
        {text:'Keep my data',style:'cancel'},
        {text:'Continue',style:'destructive',onPress:()=>Alert.alert('Confirm permanent deletion',
          'Are you absolutely sure? Your local records cannot be restored from MediConnect.',[
            {text:'Cancel',style:'cancel'},
            {text:'Erase my data',style:'destructive',onPress:()=>{void erase();}},
          ])},
      ]);
  }
  return <><Topbar title="Data & storage" onBack={back}/><Page>
    <Heading title="SQLite database" subtitle="Live storage details from your device"/>
    <Card style={{backgroundColor:healthy?C.accentSoft:C.orangeSoft}}>
      <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
        <Icon name={healthy?'checkmark-circle-outline':'information-circle-outline'}
          color={healthy?C.green:C.orange} size={27}/>
        <View style={{flex:1}}>
          <Text style={s.cardTitle}>{loading?'Checking database...':healthy?'Integrity checks passed':'Review database status'}</Text>
          <Text style={s.textSmall}>Integrity: {result?.integrity??'pending'} · FK errors: {result?.foreignKeyErrors??'—'}</Text>
        </View>
      </View>
    </Card>
    <Card>
      <Text style={s.cardTitle}>Database</Text>
      <Text style={[s.textSmall,{marginTop:5}]}>{result?.databaseName ?? 'mediconnect-v1.db'} · Local SQLite (not cloud synced)</Text>
      <Text style={[s.cardTitle,{marginTop:20,marginBottom:10}]}>Records in this database</Text>
      {(result?.tables??[]).map(x=><View key={x.name} style={{flexDirection:'row',justifyContent:'space-between',paddingVertical:9,
          borderBottomWidth:1,borderBottomColor:C.border}}>
        <Text style={s.textSmall}>{labels[x.name]??x.name}</Text>
        <Text style={s.cardTitle}>{x.count}</Text>
      </View>)}
    </Card>
    <Card>
      <Text style={s.cardTitle}>Your saved records</Text>
      <Text style={[s.textSmall,{marginTop:9}]}>Appointments: {result?.patientCounts.bookings??'—'}</Text>
      <Text style={s.textSmall}>Medical notes: {result?.patientCounts.notes??'—'}</Text>
      <Text style={s.textSmall}>Inbox messages: {result?.patientCounts.notifications??'—'}</Text>
      <Text style={s.textSmall}>Support requests: {result?.patientCounts.tickets??'—'}</Text>
    </Card>
    <Button title={loading?'Checking...':'Refresh live counts'} onPress={()=>{void load();}} loading={loading}
      icon="refresh-outline" />
    <View style={{marginTop:12}}>
      <Button title="Send a test phone notification" icon="notifications-outline" secondary onPress={()=>{
        void notifyAfterAction('MediConnect notification test','Your local notification feature is ready.').then(ok=>
          Alert.alert(ok?'Notification requested':'Notifications unavailable',ok?
            'Check your device notification panel. Delivery depends on device settings.':
            'Enable app notifications in device settings and use an installed Android/iOS build.'));
      }}/>
    </View>
    <Card style={{backgroundColor:C.orangeSoft,marginTop:20}}>
      <Text style={s.cardTitle}>Privacy & persistence</Text>
      <Text style={[s.sub,{marginTop:6,fontSize:12}]}>Records are stored on this device; close and relaunch the app to verify persistence.
      They do not sync to other devices or hospitals. Medical history is not encrypted at rest. Never enter real patient data.</Text>
    </Card>
    <Pressable accessibilityRole="button" onPress={confirmErase} style={{backgroundColor:C.redSoft,
      borderRadius:16,padding:16,alignItems:'center',marginTop:10,marginBottom:20}}>
      <Text style={{color:C.red,fontWeight:'800'}}>Erase my local account and records</Text>
    </Pressable>
  </Page></>;
}
