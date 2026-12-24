import React from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';
import { C } from '../theme';
import { Avatar, Card, Heading, Icon, Page, s } from '../components/UI';

const links = [
  { name: 'Personal details', sub: 'Name, birthday and health info', icon: 'person-outline', route: 'edit-profile' },
  { name: 'Medical history', sub: 'Your personal health notes', icon: 'document-text-outline', route: 'medical' },
  { name: 'My appointments', sub: 'Manage your upcoming visits', icon: 'calendar-outline', route: 'bookings' },
  { name: 'Hospitals and clinics', sub: 'Explore healthcare centres and services', icon: 'business-outline', route: 'hospitals' },
  { name: 'Notifications', sub: 'Care alerts and booking updates', icon: 'notifications-outline', route: 'notifications' },
  { name: 'Help and FAQs', sub: 'Answers to common questions', icon: 'help-circle-outline', route: 'faq' },
  { name: 'Contact support', sub: 'Save a local support request', icon: 'headset-outline', route: 'support' },
  { name: 'My data & storage', sub: 'SQLite status, data counts and privacy', icon: 'server-outline', route: 'storage' },
] as const;

export default function Profile() {
  const { user, go, tab, logout } = useApp();
  return (
    <Page>
      <Heading title="Your profile" subtitle="Manage your care and personal details" />
      <LinearGradient colors={[C.primaryDark, C.primary]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={{ borderRadius: 24, padding: 21, marginBottom: 23, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', width: 190, height: 190, borderRadius: 99,
          top: -100, right: -70, backgroundColor: 'rgba(255,255,255,0.07)' }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Avatar name={user?.full_name || 'Patient'} size={72} accent={C.white} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.white, fontSize: 20, fontWeight: '900' }}
              numberOfLines={2}>{user?.full_name}</Text>
            <Text style={{ color: '#E4E8FF', marginTop: 5, fontSize: 12 }}
              numberOfLines={2}>{user?.contact}</Text>
          </View>
        </View>
        <View style={{ alignSelf: 'flex-start', marginTop: 17,
          backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 10,
          paddingHorizontal: 11, paddingVertical: 7, flexDirection: 'row', gap: 7,
          alignItems: 'center' }}>
          <Icon name="shield-checkmark-outline" color={C.white} size={15} />
          <Text style={{ color: C.white, fontSize: 11, fontWeight: '800' }}>
            PATIENT PROFILE
          </Text>
        </View>
      </LinearGradient>

      <Text style={{ fontSize: 11, fontWeight: '900', letterSpacing: 1.3,
        color: C.muted, marginBottom: 13 }}>ACCOUNT & SETTINGS</Text>
      <Card style={{ padding: 3, overflow: 'hidden' }}>
        {links.map((item, i) => (
          <Pressable key={item.route} accessibilityRole="button"
            onPress={() => item.route === 'bookings'
              ? tab('bookings') : go({ name: item.route })}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 13, padding: 15,
              borderBottomWidth: i === links.length - 1 ? 0 : 1, borderColor: C.border }}>
            <View style={{ height: 45, width: 45, borderRadius: 15,
              alignItems: 'center', justifyContent: 'center', backgroundColor: C.primarySoft }}>
              <Icon name={item.icon} size={21} color={C.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.cardTitle}>{item.name}</Text>
              <Text style={[s.textSmall, { marginTop: 2 }]}>{item.sub}</Text>
            </View>
            <Icon name="chevron-forward" size={18} color={C.muted} />
          </Pressable>
        ))}
      </Card>

      <Pressable accessibilityRole="button" onPress={() => Alert.alert(
        'Sign out', 'Sign out of this device?', [
          { text: 'Stay', style: 'cancel' },
          { text: 'Sign out', style: 'destructive', onPress: () =>
            logout().catch(() => Alert.alert('Error', 'Could not sign out.')) },
        ],
      )} style={{ backgroundColor: C.redSoft, borderRadius: 17,
        flexDirection: 'row', gap: 10, padding: 18, marginTop: 14,
        alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="log-out-outline" color={C.red} />
        <Text style={{ color: C.red, fontSize: 14, fontWeight: '800' }}>Sign out</Text>
      </Pressable>
      <Text style={{ textAlign: 'center', color: C.muted, fontSize: 11,
        marginTop: 20, lineHeight: 17 }}>
        MediConnect · Your healthcare companion
      </Text>
    </Page>
  );
}
