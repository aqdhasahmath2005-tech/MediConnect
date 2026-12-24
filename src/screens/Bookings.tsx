import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useApp } from '../context/AppContext';
import { listBookings } from '../db/database';
import type { Booking } from '../types';
import { C } from '../theme';
import { Card, DoctorAvatar, Empty, Heading, Icon, Page, Pill, s } from '../components/UI';
import { readableDate, localDateTime } from '../utils/validation';

export default function Bookings() {
  const db = useSQLiteContext();
  const { user, go, tab, version } = useApp();
  const [items, setItems] = useState<Booking[]>([]);
  const [filter, setFilter] = useState<'upcoming' | 'history'>('upcoming');

  useEffect(() => {
    if (user) listBookings(db, user.id).then(setItems).catch(console.warn);
  }, [db, user?.id, version]);

  const upcoming = items
    .filter(b => b.status === 'confirmed'
      && localDateTime(b.appointment_date, b.slot).getTime() > Date.now())
    .sort((a, b) => (a.appointment_date + a.slot).localeCompare(b.appointment_date + b.slot));
  const history = items
    .filter(b => !(b.status === 'confirmed'
      && localDateTime(b.appointment_date, b.slot).getTime() > Date.now()))
    .sort((a, b) => (b.appointment_date + b.slot).localeCompare(a.appointment_date + a.slot));
  const rows = filter === 'upcoming' ? upcoming : history;

  return (
    <Page>
      <Heading title="My appointments" subtitle="Locally saved appointments; no hospital booking is confirmed by this app." />
      <View style={{ backgroundColor: C.primarySoft, borderRadius: 18, padding: 5,
        flexDirection: 'row', gap: 7, marginBottom: 24 }}>
        <View style={{ flex: 1 }}>
          <Pill title={`Upcoming (${upcoming.length})`} active={filter === 'upcoming'}
            onPress={() => setFilter('upcoming')} />
        </View>
        <View style={{ flex: 1 }}>
          <Pill title={`History (${history.length})`} active={filter === 'history'}
            onPress={() => setFilter('history')} />
        </View>
      </View>
      {rows.length ? rows.map(b => {
        const confirmed = b.status === 'confirmed';
        return (
          <Pressable key={b.id} accessibilityRole="button"
            onPress={() => go({ name: 'booking-detail', id: b.id })}>
            <Card style={{ padding: 18 }}>
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                {b.doctor_id ? (
                  <DoctorAvatar doctorId={b.doctor_id} name={b.provider_name || 'Doctor'} size={53} />
                ) : (
                  <View style={{ width: 53, height: 53, borderRadius: 17,
                    alignItems: 'center', justifyContent: 'center',
                    backgroundColor: confirmed ? C.primarySoft : C.orangeSoft }}>
                    <Icon name={confirmed ? 'calendar-outline' : 'time-outline'}
                      color={confirmed ? C.primary : C.orange} size={25} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={s.cardTitle}>{b.provider_name}</Text>
                  <Text style={[s.textSmall, { marginTop: 4 }]}>
                    {b.provider_subtitle}
                  </Text>
                  <Text style={[s.textSmall, { marginTop: 3 }]}>
                    {b.hospital_name} · {b.city}
                  </Text>
                  <Text style={[s.textSmall, { marginTop: 2 }]}>
                    {b.hospital_address}
                  </Text>
                  <View style={{ alignSelf: 'flex-start', marginTop: 9, borderRadius: 8,
                    backgroundColor: confirmed ? C.accentSoft
                      : b.status === 'cancelled' ? C.redSoft : C.blueSoft,
                    paddingHorizontal: 9, paddingVertical: 5 }}>
                    <Text style={{ color: confirmed ? C.green
                      : b.status === 'cancelled' ? C.red : C.blue,
                    fontSize: 10, fontWeight: '900' }}>
                      {confirmed ? 'SAVED LOCALLY' : b.status.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <Icon name="chevron-forward" color={C.muted} />
              </View>
              <View style={{ height: 1, backgroundColor: C.border, marginVertical: 15 }} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between',
                alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                  <Icon name="calendar-outline" size={15} color={C.primary} />
                  <Text style={s.textSmall}>{readableDate(b.appointment_date)}</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                  <Icon name="time-outline" size={15} color={C.primary} />
                  <Text style={s.textSmall}>{b.slot}</Text>
                </View>
              </View>
              <Text style={[s.textSmall, { marginTop: 9 }]}>
                {b.consultation_type === 'online' ? 'Online consultation' : 'In-person visit'}
              </Text>
              {confirmed ? (
                <Text style={[s.textSmall, { color: C.blue, marginTop: 5 }]}>
                  Not confirmed with the hospital
                </Text>
              ) : null}
            </Card>
          </Pressable>
        );
      }) : (
        <Empty icon="calendar-outline"
          title={filter === 'upcoming' ? 'Nothing planned yet' : 'No previous appointments'}
          subtitle={filter === 'upcoming'
            ? 'Explore doctors and choose a convenient appointment time.'
            : 'Your completed or cancelled bookings will appear here.'} />
      )}
      {filter === 'upcoming' && rows.length === 0 ? (
        <View style={{ alignItems: 'center', marginTop: 4 }}>
          <Pill title="Explore care" active icon="search-outline"
            onPress={() => tab('explore')} />
        </View>
      ) : null}
    </Page>
  );
}
