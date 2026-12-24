import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSQLiteContext } from 'expo-sqlite';
import { useApp } from '../context/AppContext';
import { listDoctors, listBookings, unreadNotifications } from '../db/database';
import { specialties, healthTips } from '../data/content';
import type { Doctor, Booking } from '../types';
import { Card, DoctorCard, Icon, Label, Page, s } from '../components/UI';
import { C, shadow } from '../theme';
import { readableDate, localDateTime } from '../utils/validation';

const shortcuts = [
  { icon: 'medkit-outline', name: 'Doctors', tint: C.primarySoft, color: C.primary, kind: 'doctors' },
  { icon: 'flask-outline', name: 'Lab tests', tint: C.blueSoft, color: C.blue, kind: 'lab' },
  { icon: 'fitness-outline', name: 'Packages', tint: C.orangeSoft, color: C.orange, kind: 'package' },
];

export default function Home() {
  const db = useSQLiteContext();
  const { user, go, tab, version } = useApp();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [next, setNext] = useState<Booking | null>(null);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return;
    let mounted = true;
    Promise.all([
      listDoctors(db),
      listBookings(db, user.id),
      unreadNotifications(db, user.id),
    ]).then(([results, bookings, unreadCount]) => {
      if (!mounted) return;
      setDoctors(results.slice(0, 4));
      setNext(bookings
        .filter(b => b.status === 'confirmed'
          && localDateTime(b.appointment_date, b.slot).getTime() > Date.now())
        .sort((a, b) => (a.appointment_date + a.slot)
          .localeCompare(b.appointment_date + b.slot))[0] || null);
      setUnread(unreadCount);
    }).catch(console.warn);
    return () => { mounted = false; };
  }, [user?.id, version, db]);

  const firstName = user?.full_name?.split(' ')[0] || 'there';

  return (
    <Page>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 23 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 13, color: C.muted, fontWeight: '600' }}>
            GOOD TO SEE YOU  ✦
          </Text>
          <Text style={{ fontSize: 25, fontWeight: '900', color: C.navy,
            letterSpacing: -0.6, marginTop: 4 }}>
            Hello, {firstName} 👋
          </Text>
        </View>
        <Pressable accessibilityLabel="Open notifications" accessibilityRole="button"
          onPress={() => go({ name: 'notifications' })}
          style={{ backgroundColor: C.white, width: 50, height: 50, borderRadius: 17,
            alignItems: 'center', justifyContent: 'center', borderWidth: 1,
            borderColor: C.border, ...shadow }}>
          <Icon name="notifications-outline" color={C.navy} size={23} />
          {unread > 0 ? <View style={{ position: 'absolute', right: 11, top: 10,
            backgroundColor: C.red, borderRadius: 7, width: 11, height: 11,
            borderWidth: 2, borderColor: C.white }} /> : null}
        </Pressable>
      </View>

      <LinearGradient colors={[C.primaryDark, C.primary, '#7A80ED']}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={{ borderRadius: 27, marginBottom: 22, padding: 24, minHeight: 230,
          overflow: 'hidden', ...shadow }}>
        <View style={{ position: 'absolute', top: -40, right: -65, height: 210,
          width: 210, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.10)' }} />
        <View style={{ position: 'absolute', top: 58, right: 12, height: 104,
          width: 104, borderRadius: 55, borderWidth: 21,
          borderColor: 'rgba(255,255,255,0.09)' }} />
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <View style={{ backgroundColor: 'rgba(255,255,255,0.17)', borderRadius: 30,
            paddingHorizontal: 12, paddingVertical: 7, flexDirection: 'row', gap: 6,
            alignItems: 'center' }}>
            <Icon name="sparkles-outline" color={C.white} size={13} />
            <Text style={{ color: C.white, fontSize: 11, fontWeight: '800' }}>CARE MADE SIMPLE</Text>
          </View>
        </View>
        <Text style={{ fontSize: 28, lineHeight: 35, fontWeight: '900',
          color: C.white, maxWidth: 252, marginTop: 16, letterSpacing: -0.5 }}>
          Better care starts here.
        </Text>
        <Text style={{ color: '#E2E7FF', fontSize: 13, lineHeight: 19,
          maxWidth: 260, marginTop: 7 }}>
          Find specialists and manage your health visits in one place.
        </Text>
        <Pressable accessibilityRole="button" onPress={() => tab('explore')}
          style={{ backgroundColor: C.white, alignSelf: 'flex-start', borderRadius: 13,
            marginTop: 21, paddingHorizontal: 17, paddingVertical: 12,
            flexDirection: 'row', alignItems: 'center', gap: 9 }}>
          <Text style={{ color: C.primaryDark, fontSize: 13, fontWeight: '900' }}>
            Find a doctor
          </Text>
          <Icon name="arrow-forward" size={16} color={C.primaryDark} />
        </Pressable>
      </LinearGradient>

      {next ? (
        <Pressable accessibilityRole="button"
          onPress={() => go({ name: 'booking-detail', id: next.id })}>
          <Card style={{ flexDirection: 'row', gap: 13, alignItems: 'center',
            backgroundColor: C.accentSoft, borderColor: '#CFF0E9' }}>
            <View style={{ width: 49, height: 49, borderRadius: 15,
              backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="calendar-outline" color={C.accent} size={25} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 10, color: C.green, fontWeight: '900', marginBottom: 4 }}>
                YOUR NEXT SAVED APPOINTMENT
              </Text>
              <Text style={s.cardTitle}>{next.provider_name}</Text>
              <Text style={s.textSmall}>{readableDate(next.appointment_date)} · {next.slot}</Text>
              <Text style={[s.textSmall, { marginTop: 4 }]}>
                {next.hospital_name} · {next.city}
              </Text>
              <Text style={s.textSmall}>{next.hospital_address}</Text>
            </View>
            <Icon name="chevron-forward" size={20} color={C.green} />
          </Card>
        </Pressable>
      ) : null}

      <Pressable accessibilityRole="button" onPress={() => tab('explore')}
        style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.white,
          paddingHorizontal: 16, minHeight: 57, borderRadius: 17,
          borderWidth: 1, borderColor: C.border, marginBottom: 21, ...shadow }}>
        <Icon name="search-outline" size={22} color={C.primary} />
        <Text style={{ marginLeft: 12, color: C.muted, fontSize: 14, flex: 1 }}>
          Search doctors, specialties, services...
        </Text>
        <Icon name="options-outline" size={21} color={C.primary} />
      </Pressable>

      <Label>What do you need?</Label>
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
        {shortcuts.map(item => (
          <Pressable key={item.kind} accessibilityRole="button"
            onPress={() => item.kind === 'doctors'
              ? tab('explore')
              : go({ name: 'explore', filter: item.kind as 'lab' | 'package' })}
            style={{ backgroundColor: C.white, borderWidth: 1, borderColor: C.border,
              borderRadius: 20, flex: 1, paddingVertical: 18, alignItems: 'center',
              gap: 11, ...shadow }}>
            <View style={{ width: 51, height: 51, borderRadius: 17,
              alignItems: 'center', justifyContent: 'center', backgroundColor: item.tint }}>
              <Icon name={item.icon} size={26} color={item.color} />
            </View>
            <Text style={{ fontSize: 12, fontWeight: '800', color: C.navy }}>
              {item.name}
            </Text>
          </Pressable>
        ))}
      </View>

      <Label action="See all" onAction={() => tab('explore')}>Browse by specialty</Label>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10, paddingBottom: 8 }} style={{ marginBottom: 20 }}>
        {specialties.map((sp, index) => (
          <Pressable key={sp.name} accessibilityRole="button"
            onPress={() => go({ name: 'explore', specialty: sp.name })}
            style={{ padding: 13, width: 110, borderRadius: 17,
              borderWidth: 1, borderColor: C.border, backgroundColor: C.white,
              alignItems: 'center', gap: 10 }}>
            <View style={{ width: 45, height: 45, borderRadius: 14,
              alignItems: 'center', justifyContent: 'center',
              backgroundColor: index % 3 === 0 ? C.primarySoft
                : index % 3 === 1 ? C.accentSoft : C.orangeSoft }}>
              <Icon name={sp.icon} color={index % 3 === 0 ? C.primary
                : index % 3 === 1 ? C.accent : C.orange} size={23} />
            </View>
            <Text numberOfLines={2} style={{ fontSize: 11, textAlign: 'center',
              fontWeight: '800', color: C.ink }}>{sp.name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <Label action="View doctors" onAction={() => tab('explore')}>Popular doctors</Label>
      {doctors.map(d => <DoctorCard key={d.id} doctor={d}
        onPress={() => go({ name: 'doctor', id: d.id })} />)}

      <Label action="More tips" onAction={() => tab('wellness')}>Your wellness note</Label>
      <Card style={{ backgroundColor: C.blueSoft, borderColor: '#D4E9FB',
        flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ backgroundColor: C.white, borderRadius: 15, padding: 13 }}>
          <Icon name={healthTips[0].icon} color={C.blue} size={27} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.cardTitle}>{healthTips[0].title}</Text>
          <Text style={[s.textSmall, { marginTop: 5 }]}>{healthTips[0].body}</Text>
        </View>
      </Card>
      <Text style={{ textAlign: 'center', fontSize: 11, color: C.muted,
        marginTop: 9, lineHeight: 16 }}>
        Explore care services and manage appointments in one place.
      </Text>
    </Page>
  );
}
