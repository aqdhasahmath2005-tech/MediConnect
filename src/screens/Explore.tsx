import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useApp } from '../context/AppContext';
import { listDoctors, listServices } from '../db/database';
import { DoctorCard, Empty, Heading, Icon, Page, Pill, ServiceCard } from '../components/UI';
import { C, shadow } from '../theme';
import type { Doctor, MedicalService } from '../types';
import { upcomingDates, canBookSlot } from '../utils/validation';

type Mode = 'doctors' | 'lab' | 'package';

export default function Explore({
  initialMode = 'doctors', initialSpecialty = 'All',
}: { initialMode?: Mode; initialSpecialty?: string }) {
  const db = useSQLiteContext();
  const { go } = useApp();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [services, setServices] = useState<MedicalService[]>([]);
  const [mode, setMode] = useState<Mode>(initialMode);
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('All');
  const [specialty, setSpecialty] = useState(initialSpecialty);
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    Promise.all([listDoctors(db), listServices(db)])
      .then(([d, s]) => { setDoctors(d); setServices(s); })
      .catch(console.warn);
  }, [db]);

  const cities = useMemo(() => [
    'All', ...Array.from(new Set(doctors.map(d => d.city || ''))).filter(Boolean).sort(),
  ], [doctors]);
  const specialties = useMemo(() => [
    'All', ...Array.from(new Set(doctors.map(d => d.specialty))).sort(),
  ], [doctors]);
  const filtered = useMemo(() => doctors.filter(d => {
    const q = query.toLowerCase().trim();
    return (!q || `${d.name} ${d.specialty} ${d.hospital_name} ${d.city}`
      .toLowerCase().includes(q))
      && (city === 'All' || d.city === city)
      && (specialty === 'All' || d.specialty === specialty)
      && (!available || upcomingDates(7).some(date =>
        d.slots.split(',').some(time => canBookSlot(date, time, d.days, d.slots))));
  }), [doctors, query, city, specialty, available]);
  const filteredServices = useMemo(() => services.filter(service =>
    service.kind === mode
      && `${service.name} ${service.category} ${service.hospital_name} ${service.city}`
        .toLowerCase().includes(query.toLowerCase().trim())
      && (city === 'All' || service.city === city)), [services, mode, query, city]);

  return (
    <Page>
      <Heading title="Find your care" subtitle="Explore doctors, tests and health packages · Illustrative listings" />
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.white,
        borderWidth: 1, borderColor: C.border, borderRadius: 18,
        paddingHorizontal: 15, marginBottom: 20, ...shadow }}>
        <Icon name="search-outline" color={C.primary} size={23} />
        <TextInput accessibilityLabel="Search doctors or services" value={query}
          onChangeText={setQuery} placeholder="Search doctors, specialties..."
          placeholderTextColor={C.muted} returnKeyType="search"
          style={{ flex: 1, paddingVertical: 17, paddingHorizontal: 12,
            fontSize: 14, color: C.navy }} />
        <Icon name="options-outline" size={20} color={C.primary} />
      </View>

      <View style={{ backgroundColor: C.primarySoft, borderRadius: 17,
        padding: 5, flexDirection: 'row', gap: 5, marginBottom: 22 }}>
        {[
          { key: 'doctors', text: 'Doctors', icon: 'medkit-outline' },
          { key: 'lab', text: 'Lab tests', icon: 'flask-outline' },
          { key: 'package', text: 'Packages', icon: 'fitness-outline' },
        ].map(item => (
          <View key={item.key} style={{ flex: 1 }}>
            <Pill title={item.text} active={mode === item.key}
              onPress={() => {
                setMode(item.key as Mode);
                if (item.key === 'doctors') setSpecialty('All');
              }} />
          </View>
        ))}
      </View>

      <Text style={{ fontSize: 11, color: C.muted, fontWeight: '900',
        letterSpacing: 1.3, marginBottom: 10 }}>LOCATION</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={{ marginBottom: 18 }} contentContainerStyle={{ gap: 8 }}>
        {cities.map(x => <Pill key={x} title={x} active={x === city}
          onPress={() => setCity(x)} />)}
      </ScrollView>

      {mode === 'doctors' ? (
        <>
          <Text style={{ fontSize: 11, color: C.muted, fontWeight: '900',
            letterSpacing: 1.3, marginBottom: 10 }}>SPECIALIZATION</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 17 }} contentContainerStyle={{ gap: 8 }}>
            {specialties.map(x => <Pill key={x} title={x} active={x === specialty}
              onPress={() => setSpecialty(x)} />)}
          </ScrollView>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between',
            alignItems: 'center', gap: 7, marginBottom: 16 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.navy, fontSize: 17, fontWeight: '900' }}>
                {filtered.length} {filtered.length === 1 ? 'doctor' : 'doctors'} found
              </Text>
              <Text style={{ fontSize: 11, color: C.muted, marginTop: 3 }}>
                Choose a profile to view availability
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
            <Pill title="Available next 7 days" icon="time-outline" active={available}
              onPress={() => setAvailable(!available)} />
          </View>
          {filtered.length
            ? filtered.map(d => <DoctorCard key={d.id} doctor={d}
              onPress={() => go({ name: 'doctor', id: d.id })} />)
            : <Empty icon="search-outline" title="No matching doctors"
              subtitle="Try another specialty or location." />}
        </>
      ) : (
        <>
          <Text style={{ color: C.navy, fontSize: 17, fontWeight: '900', marginBottom: 15 }}>
            {filteredServices.length} {mode === 'lab' ? 'lab tests' : 'health packages'}
          </Text>
          {filteredServices.length
            ? filteredServices.map(item => <ServiceCard key={item.id} service={item}
              onPress={() => go({ name: 'service', id: item.id })} />)
            : <Empty icon="flask-outline" title="No matching services"
              subtitle="Try another search or location." />}
        </>
      )}
    </Page>
  );
}
