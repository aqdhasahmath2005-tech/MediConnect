import React, { useEffect } from 'react';
import { ActivityIndicator, BackHandler, Platform, Pressable, Text, View } from 'react-native';
import { SQLiteProvider } from 'expo-sqlite';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from './src/context/AppContext';
import { initialiseDatabase } from './src/db/database';
import { C } from './src/theme';
import { Icon } from './src/components/UI';
import type { TabName } from './src/types';
import Auth from './src/screens/Auth';
import Home from './src/screens/Home';
import Explore from './src/screens/Explore';
import Bookings from './src/screens/Bookings';
import Wellness from './src/screens/Wellness';
import Profile from './src/screens/Profile';
import StorageScreen from './src/screens/Storage';
import {
  BookingDetail, BookingForm, DoctorDetail, HospitalDetail, HospitalsScreen, ServiceDetail,
} from './src/screens/Details';
import {
  EditProfile, FAQScreen, MedicalHistory, NotificationsScreen, SupportScreen,
} from './src/screens/UserFeatures';

const tabs: { name: TabName; label: string; icon: string; selected: string }[] = [
  { name: 'home', label: 'Home', icon: 'home-outline', selected: 'home' },
  { name: 'explore', label: 'Explore', icon: 'compass-outline', selected: 'compass' },
  { name: 'bookings', label: 'Bookings', icon: 'calendar-outline', selected: 'calendar' },
  { name: 'wellness', label: 'Wellness', icon: 'heart-outline', selected: 'heart' },
  { name: 'profile', label: 'Profile', icon: 'person-outline', selected: 'person' },
];

function TabBar() {
  const { route, tab } = useApp();
  return (
    <View style={{ minHeight: 73, flexDirection: 'row', backgroundColor: C.white,
      borderTopWidth: 1, borderTopColor: C.border, paddingTop: 7,
      paddingHorizontal: 6, justifyContent: 'space-around' }}>
      {tabs.map(item => {
        const active = route.name === item.name;
        return (
          <Pressable key={item.name} accessibilityRole="tab"
            accessibilityState={{ selected: active }} onPress={() => tab(item.name)}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4,
              paddingBottom: 5 }}>
            <View style={{ width: 51, height: 32, borderRadius: 14, backgroundColor: active
              ? C.primarySoft : C.white, justifyContent: 'center', alignItems: 'center' }}>
              <Icon name={active ? item.selected : item.icon} size={22}
                color={active ? C.primary : C.muted} />
            </View>
            <Text style={{ fontSize: 10, fontWeight: active ? '900' : '600',
              color: active ? C.primaryDark : C.muted }}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function AppShell() {
  const { busy, user, route, back, tab } = useApp();
  useEffect(() => {
    if (Platform.OS !== 'android' || !user) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (route.name === 'home') return false;
      if (tabs.some(item => item.name === route.name)) tab('home');
      else back();
      return true;
    });
    return () => subscription.remove();
  }, [user, route, back, tab]);

  if (busy) return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center',
      backgroundColor: C.bg }}>
      <ActivityIndicator size="large" color={C.primary} />
      <Text style={{ color: C.muted, marginTop: 15 }}>Preparing MediConnect...</Text>
    </View>
  );
  if (!user) return <Auth />;

  let screen: React.ReactNode;
  switch (route.name) {
    case 'home': screen = <Home />; break;
    case 'explore': screen = <Explore initialMode={route.filter}
      initialSpecialty={route.specialty} />; break;
    case 'bookings': screen = <Bookings />; break;
    case 'wellness': screen = <Wellness />; break;
    case 'profile': screen = <Profile />; break;
    case 'doctor': screen = <DoctorDetail doctorId={route.id || ''} />; break;
    case 'service': screen = <ServiceDetail serviceId={route.id || ''} />; break;
    case 'booking': screen = <BookingForm route={route} />; break;
    case 'booking-detail': screen = <BookingDetail bookingId={route.id || ''} />; break;
    case 'notifications': screen = <NotificationsScreen />; break;
    case 'hospitals': screen = <HospitalsScreen />; break;
    case 'hospital': screen = <HospitalDetail hospitalId={route.id || ''} />; break;
    case 'medical': screen = <MedicalHistory />; break;
    case 'edit-profile': screen = <EditProfile />; break;
    case 'support': screen = <SupportScreen />; break;
    case 'faq': screen = <FAQScreen />; break;
    case 'storage': screen = <StorageScreen />; break;
    default: screen = <Home />;
  }

  const main = tabs.some(item => item.name === route.name);
  return <View style={{ flex: 1 }}>{screen}{main ? <TabBar /> : null}</View>;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: C.white }} edges={['top', 'bottom']}>
        <StatusBar style="dark" backgroundColor={C.white} />
        <React.Suspense fallback={
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator color={C.primary} />
          </View>}>
          <SQLiteProvider databaseName="mediconnect-v1.db"
            onInit={initialiseDatabase} useSuspense>
            <AppProvider><AppShell /></AppProvider>
          </SQLiteProvider>
        </React.Suspense>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
