import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, R, shadow } from '../theme';
import type { Doctor, MedicalService, Hospital } from '../types';
import { currency, upcomingDates, localDateTime } from '../utils/validation';
import { serviceTimes } from '../db/seed';

export const Icon = ({
  name,
  size = 21,
  color = C.primary,
}: { name: string; size?: number; color?: string }) => (
  <Ionicons name={name as keyof typeof Ionicons.glyphMap} size={size} color={color} />
);

export function Page({
  children,
  scroll = true,
  style,
}: { children: React.ReactNode; scroll?: boolean; style?: ViewStyle }) {
  const container = { flex: 1, backgroundColor: C.bg, ...style };
  return scroll ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={s.pageContent}
      style={container}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[container, s.pageContent]}>{children}</View>
  );
}

export function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={{ marginBottom: 23 }}>
      <Text style={s.h1}>{title}</Text>
      {subtitle ? <Text style={s.sub}>{subtitle}</Text> : null}
    </View>
  );
}

export function Topbar({
  title,
  onBack,
  right,
}: { title: string; onBack?: () => void; right?: React.ReactNode }) {
  return (
    <View style={s.topbar}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={s.back}
          onPress={onBack}
        >
          <Icon name="arrow-back" color={C.navy} />
        </Pressable>
      ) : (
        <View style={{ width: 44 }} />
      )}
      <Text numberOfLines={1} style={s.topTitle}>{title}</Text>
      {right || <View style={{ width: 44 }} />}
    </View>
  );
}

export function Label({
  children,
  action,
  onAction,
}: { children: string; action?: string; onAction?: () => void }) {
  return (
    <View style={s.section}>
      <Text style={s.sectionTitle}>{children}</Text>
      {action ? (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={8}>
          <Text style={s.link}>{action}  <Icon name="arrow-forward" size={13} /></Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Button({
  title,
  onPress,
  secondary = false,
  loading = false,
  disabled = false,
  icon,
  destructive = false,
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  destructive?: boolean;
}) {
  const textColor = secondary ? C.primary : C.white;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={loading || disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        secondary && s.buttonSecondary,
        destructive && s.buttonDanger,
        (loading || disabled) && { opacity: 0.48 },
        pressed && { opacity: 0.82, transform: [{ scale: 0.995 }] },
      ]}
    >
      {loading ? <ActivityIndicator color={textColor} /> : (
        <>
          {icon ? <Icon name={icon} size={19} color={textColor} /> : null}
          <Text style={[s.buttonText, secondary && { color: C.primary }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Input({ label, error, ...props }: TextInputProps & { label?: string; error?: string }) {
  return (
    <View style={{ marginBottom: 16 }}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <TextInput
        {...props}
        placeholderTextColor="#9AA5B9"
        selectionColor={C.primary}
        style={[
          s.input,
          props.multiline && { height: 126, paddingTop: 14, textAlignVertical: 'top' },
          error && { borderColor: C.red },
        ]}
        accessibilityLabel={label || props.placeholder}
      />
      {error ? <Text style={s.inputError}>{error}</Text> : null}
    </View>
  );
}

export function Pill({
  title,
  active,
  onPress,
  icon,
}: { title: string; active?: boolean; onPress?: () => void; icon?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={({ pressed }) => [s.pill, active && s.pillActive, pressed && { opacity: 0.8 }]}
    >
      {icon ? <Icon name={icon} size={16} color={active ? C.white : C.primary} /> : null}
      <Text style={[s.pillText, active && { color: C.white }]}>{title}</Text>
    </Pressable>
  );
}

export function Avatar({
  name,
  accent,
  size = 58,
}: { name: string; accent?: string; size?: number }) {
  const letters = name.replace(/^Dr\.\s*/i, '').split(/\s+/).filter(Boolean)
    .slice(0, 2).map(word => word[0]?.toUpperCase() || '').join('');
  return (
    <View style={{
      width: size, height: size, borderRadius: Math.round(size * 0.36),
      backgroundColor: accent || C.primarySoft, alignItems: 'center', justifyContent: 'center',
      borderWidth: 1, borderColor: 'rgba(76,99,230,0.07)',
    }}>
      <Text style={{ color: C.primaryDark, fontSize: Math.round(size * 0.29), fontWeight: '900' }}>
        {letters || 'MC'}
      </Text>
    </View>
  );
}

/** Name-initials avatar; no profile photographs or bundled doctor images are used. */
export function DoctorAvatar({
  name,
  accent,
  size = 58,
}: { doctorId: string; name: string; accent?: string; size?: number }) {
  return <Avatar name={name} accent={accent} size={size} />;
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function DoctorCard({ doctor, onPress }: { doctor: Doctor; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View ${doctor.name}`}
      onPress={onPress}
      style={({ pressed }) => [s.doctorCard, pressed && { opacity: 0.84 }]}
    >
      <View style={{ marginRight: 14 }}>
        <DoctorAvatar doctorId={doctor.id} name={doctor.name} accent={doctor.accent} size={66} />
        <View style={s.avatarAccent}><Icon name="medical" size={11} color={C.white} /></View>
      </View>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6 }}>
          <Text numberOfLines={2} style={[s.cardTitle, { flex: 1 }]}>{doctor.name}</Text>
          <View style={s.ratingBadge}>
            <Icon name="star" size={12} color={C.orange} />
            <Text style={s.ratingText}>{doctor.rating.toFixed(1)}</Text>
          </View>
        </View>
        <Text style={{ color: C.primary, fontWeight: '700', fontSize: 12, marginTop: 4 }}>
          {doctor.specialty}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 7, gap: 5 }}>
          <Icon name="location-outline" size={14} color={C.muted} />
          <Text style={s.textSmall}>{doctor.hospital_name} · {doctor.city}</Text>
        </View>
        {doctor.hospital_address ? (
          <Text style={[s.textSmall, { marginTop: 3, marginLeft: 19 }]}>
            {doctor.hospital_address}
          </Text>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 9 }}>
          <Text style={s.textSmall}>{doctor.experience} yrs experience</Text>
          <View style={{ flex: 1 }} />
          <Text style={s.price}>{currency(doctor.fee_inperson)}</Text>
          <Text style={s.textSmall}> / visit</Text>
          <View style={s.cardArrow}><Icon name="arrow-forward" size={16} color={C.primary} /></View>
        </View>
      </View>
    </Pressable>
  );
}

export function ServiceCard({ service, onPress }: { service: MedicalService; onPress: () => void }) {
  const lab = service.kind === 'lab';
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={s.serviceCard}>
      <View style={[s.iconbox, { backgroundColor: lab ? C.blueSoft : C.orangeSoft }]}>
        <Icon name={lab ? 'flask-outline' : 'fitness-outline'} size={25}
          color={lab ? C.blue : C.orange} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.cardTitle}>{service.name}</Text>
        <Text style={[s.textSmall, { marginTop: 5 }]}>{service.city}  ·  {service.duration}</Text>
        <Text style={[s.price, { marginTop: 7 }]}>{currency(service.price)}</Text>
      </View>
      <View style={s.cardArrow}><Icon name="arrow-forward" size={16} color={C.primary} /></View>
    </Pressable>
  );
}

export function HospitalCard({ hospital, onPress }: { hospital: Hospital; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={s.serviceCard}>
      <View style={[s.iconbox, { backgroundColor: C.accentSoft }]}>
        <Icon name="business-outline" size={25} color={C.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.cardTitle}>{hospital.name}</Text>
        <Text style={[s.textSmall, { marginTop: 4 }]}>{hospital.city}</Text>
        <Text style={[s.textSmall, { marginTop: 3 }]} numberOfLines={1}>{hospital.address}</Text>
      </View>
      <View style={s.cardArrow}><Icon name="arrow-forward" size={16} color={C.primary} /></View>
    </Pressable>
  );
}

export function Empty({
  icon = 'calendar-outline', title, subtitle,
}: { icon?: string; title: string; subtitle: string }) {
  return (
    <View style={s.empty}>
      <View style={[s.iconbox, { width: 86, height: 86, borderRadius: 28,
        backgroundColor: C.primarySoft, marginBottom: 20 }]}
      >
        <Icon name={icon} size={36} />
      </View>
      <Text style={[s.h2, { textAlign: 'center' }]}>{title}</Text>
      <Text style={[s.sub, { textAlign: 'center', marginTop: 8 }]}>{subtitle}</Text>
    </View>
  );
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: C.border, marginVertical: 16 }} />;
}

export function DateAndTime({
  date, onDate, time, onTime, days, slots, unavailable = [],
}: {
  date: string; onDate: (d: string) => void; time: string; onTime: (t: string) => void;
  days?: string; slots?: string; unavailable?: string[];
}) {
  const dateOptions = upcomingDates(30);
  const allowed = slots ? slots.split(',') : serviceTimes;
  return (
    <>
      <Label>Choose a date</Label>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={{ marginBottom: 23 }} contentContainerStyle={{ gap: 9 }}>
        {dateOptions.map(d => {
          const day = localDateTime(d, '10:00').getDay();
          const inactive = days ? !days.split(',').includes(String(day)) : day === 0;
          const dt = localDateTime(d, '10:00');
          return (
            <Pressable key={d} disabled={inactive} onPress={() => { onDate(d); onTime(''); }}
              style={[s.day, date === d && s.dayActive, inactive && { opacity: 0.35 }]}
            >
              <Text style={[s.dayText, date === d && { color: C.white }]}>
                {dt.toLocaleDateString('en-LK', { weekday: 'short' })}
              </Text>
              <Text style={[s.dayNum, date === d && { color: C.white }]}>{dt.getDate()}</Text>
              <Text style={[s.dayText, date === d && { color: C.white }]}>
                {dt.toLocaleDateString('en-LK', { month: 'short' })}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <Label>Available time slots</Label>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 22 }}>
        {allowed.map(t => {
          const inactive = unavailable.includes(t)
            || localDateTime(date, t).getTime() <= Date.now() + 5 * 60000
            || (days && !days.split(',').includes(String(localDateTime(date, t).getDay())))
            || (!days && localDateTime(date, t).getDay() === 0);
          return (
            <Pressable accessibilityRole="button" key={t} disabled={!!inactive}
              onPress={() => onTime(t)} style={[s.time, time === t && s.timeActive,
                inactive && { opacity: 0.32 }]}
            >
              <Text style={[s.pillText, time === t && { color: C.white }]}>{t}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={[s.textSmall, { marginBottom: 15 }]}>Sri Lanka time · Dimmed slots are unavailable.</Text>
    </>
  );
}

export const s = StyleSheet.create({
  pageContent: { paddingHorizontal: 20, paddingTop: 23, paddingBottom: 46 },
  h1: { fontSize: 29, color: C.navy, fontWeight: '900', letterSpacing: -0.8, lineHeight: 36 },
  h2: { fontSize: 20, color: C.navy, fontWeight: '800', letterSpacing: -0.3 },
  sub: { fontSize: 14, lineHeight: 21, color: C.muted, marginTop: 5 },
  topbar: { height: 64, backgroundColor: C.white, borderBottomWidth: 1,
    borderBottomColor: C.border, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: 20 },
  topTitle: { fontSize: 17, fontWeight: '800', color: C.navy, flex: 1, textAlign: 'center' },
  back: { height: 44, width: 44, alignItems: 'center', justifyContent: 'center',
    borderRadius: 15, backgroundColor: C.bg },
  section: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: 10, marginBottom: 15 },
  sectionTitle: { fontSize: 19, color: C.navy, fontWeight: '800', letterSpacing: -0.3 },
  link: { fontSize: 13, color: C.primary, fontWeight: '800' },
  button: { minHeight: 54, borderRadius: R.sm, backgroundColor: C.primary, alignItems: 'center',
    justifyContent: 'center', flexDirection: 'row', gap: 9, paddingHorizontal: 16, marginVertical: 5 },
  buttonSecondary: { backgroundColor: C.white, borderWidth: 1.2, borderColor: C.primary },
  buttonDanger: { backgroundColor: C.red },
  buttonText: { color: C.white, fontSize: 15, fontWeight: '800' },
  label: { fontSize: 13, fontWeight: '700', color: C.ink, marginBottom: 8 },
  input: { minHeight: 54, borderRadius: R.sm, borderWidth: 1.1, borderColor: C.border,
    backgroundColor: C.white, paddingHorizontal: 16, fontSize: 15, color: C.navy },
  inputError: { color: C.red, fontSize: 12, marginTop: 5 },
  pill: { paddingHorizontal: 15, paddingVertical: 11, minHeight: 41, borderRadius: R.pill,
    borderWidth: 1, borderColor: C.border, backgroundColor: C.white,
    flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
  pillActive: { backgroundColor: C.primary, borderColor: C.primary },
  pillText: { color: C.ink, fontSize: 12, fontWeight: '700' },
  card: { backgroundColor: C.white, borderRadius: R.md, padding: 18,
    borderWidth: 1, borderColor: C.border, marginBottom: 13, ...shadow },
  cardTitle: { fontSize: 15, color: C.navy, fontWeight: '800', lineHeight: 21 },
  textSmall: { fontSize: 12, color: C.muted, lineHeight: 18 },
  price: { fontSize: 15, fontWeight: '900', color: C.primaryDark },
  doctorCard: { backgroundColor: C.white, flexDirection: 'row', alignItems: 'center',
    padding: 15, borderRadius: R.md, marginBottom: 12,
    borderWidth: 1, borderColor: C.border, ...shadow },
  serviceCard: { backgroundColor: C.white, flexDirection: 'row', alignItems: 'center',
    padding: 16, borderRadius: R.md, marginBottom: 12,
    borderWidth: 1, borderColor: C.border, gap: 13, ...shadow },
  iconbox: { width: 54, height: 54, borderRadius: 17,
    alignItems: 'center', justifyContent: 'center' },
  cardArrow: { width: 29, height: 29, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', backgroundColor: C.primarySoft },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 7, paddingVertical: 4, borderRadius: 9, backgroundColor: C.orangeSoft },
  ratingText: { color: C.ink, fontSize: 11, fontWeight: '800' },
  avatarAccent: { position: 'absolute', bottom: -4, right: 5, width: 21, height: 21,
    borderRadius: 11, backgroundColor: C.accent, borderWidth: 2, borderColor: C.white,
    alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', paddingVertical: 55, paddingHorizontal: 14 },
  day: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border,
    width: 67, height: 85, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  dayActive: { backgroundColor: C.primary, borderColor: C.primary },
  dayText: { color: C.muted, fontSize: 11, fontWeight: '600' },
  dayNum: { color: C.navy, fontSize: 21, fontWeight: '800', marginVertical: 3 },
  time: { minWidth: 72, alignItems: 'center', paddingHorizontal: 17, paddingVertical: 13,
    backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 12 },
  timeActive: { backgroundColor: C.primary, borderColor: C.primary },
});
