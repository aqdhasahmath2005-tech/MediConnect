import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
  Pressable,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';
import { Button, Icon, Input } from '../components/UI';
import { C, shadow } from '../theme';

export default function Auth() {
  const { login, register } = useApp();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPw, setShowPw] = useState(false);

  async function submit() {
    if (mode === 'signup' && password !== confirm) {
      Alert.alert('Password mismatch', 'Both passwords must match.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signup') await register(name, contact, password);
      else await login(contact, password);
    } catch (e) {
      Alert.alert('Could not continue', e instanceof Error ? e.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}>
        <LinearGradient colors={[C.primaryDark, C.primary, '#7A80ED']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ paddingHorizontal: 26, paddingTop: 44, paddingBottom: 43,
            borderBottomLeftRadius: 38, borderBottomRightRadius: 38, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', top: -90, right: -70, height: 260, width: 260,
            borderRadius: 140, backgroundColor: 'rgba(255,255,255,0.08)' }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 33 }}>
            <View style={{ width: 49, height: 49, borderRadius: 17,
              backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="medical" size={27} color={C.primary} />
            </View>
            <View>
              <Text style={{ fontSize: 24, fontWeight: '900', color: C.white,
                letterSpacing: -0.8 }}>MediConnect</Text>
              <Text style={{ fontSize: 10, color: '#DDE3FF', letterSpacing: 1.8,
                marginTop: 2, fontWeight: '700' }}>YOUR CARE COMPANION</Text>
            </View>
          </View>
          <Text style={{ color: C.white, fontSize: 30, lineHeight: 38,
            fontWeight: '900', letterSpacing: -0.6 }}>
            Healthcare, made{ '\n' }simple for you.
          </Text>
          <Text style={{ color: '#E6EAFF', fontSize: 13, lineHeight: 20,
            marginTop: 12, maxWidth: 295 }}>
            Discover care, choose a convenient time, and stay on top of your appointments.
          </Text>
          <View style={{ flexDirection: 'row', gap: 9, marginTop: 22 }}>
            {[
              { icon: 'search-outline', label: 'Discover' },
              { icon: 'calendar-outline', label: 'Book' },
              { icon: 'heart-outline', label: 'Care' },
            ].map(x => (
              <View key={x.label} style={{ flexDirection: 'row', alignItems: 'center',
                gap: 6, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 99,
                backgroundColor: 'rgba(255,255,255,0.14)' }}>
                <Icon name={x.icon} size={14} color={C.white} />
                <Text style={{ color: C.white, fontWeight: '700', fontSize: 11 }}>{x.label}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>

        <View style={{ paddingHorizontal: 22, paddingTop: 27, paddingBottom: 32, flex: 1 }}>
          <View style={{ backgroundColor: C.primarySoft, flexDirection: 'row', borderRadius: 16,
            padding: 4, marginBottom: 25 }}>
            {[
              { key: 'signin', label: 'Sign in' },
              { key: 'signup', label: 'Create account' },
            ].map(x => (
              <Pressable key={x.key} accessibilityRole="button"
                accessibilityState={{ selected: mode === x.key }}
                onPress={() => { setMode(x.key as 'signin' | 'signup'); setConfirm(''); }}
                style={{ flex: 1, minHeight: 44, alignItems: 'center',
                  justifyContent: 'center', borderRadius: 12,
                  backgroundColor: mode === x.key ? C.white : 'transparent',
                  ...(mode === x.key ? shadow : {}) }}>
                <Text style={{ fontSize: 13, fontWeight: '800',
                  color: mode === x.key ? C.primaryDark : C.muted }}>{x.label}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={{ fontSize: 25, fontWeight: '900', color: C.navy,
            marginBottom: 5, letterSpacing: -0.6 }}>
            {mode === 'signin' ? 'Welcome back' : 'Let’s get started'}
          </Text>
          <Text style={{ color: C.muted, fontSize: 13, lineHeight: 19,
            marginBottom: 22 }}>
            {mode === 'signin'
              ? 'Sign in to view your personal care space.'
              : 'Create your patient account to explore care.'}
          </Text>

          {mode === 'signup' ? (
            <Input label="Full name" value={name} onChangeText={setName}
              placeholder="Your full name" autoCapitalize="words" />
          ) : null}
          <Input label="Email or Sri Lankan mobile" value={contact}
            onChangeText={setContact} placeholder="you@example.com or 07XXXXXXXX"
            keyboardType="email-address" autoCapitalize="none" autoComplete="username" />
          <View style={{ position: 'relative' }}>
            <Input label="Password" value={password} onChangeText={setPassword}
              secureTextEntry={!showPw} placeholder="Enter your password"
              autoCapitalize="none"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} />
            <Pressable accessibilityRole="button" hitSlop={9}
              onPress={() => setShowPw(!showPw)}
              accessibilityLabel={showPw ? 'Hide password' : 'Show password'}
              style={{ position: 'absolute', right: 13, top: 37, padding: 6 }}>
              <Icon name={showPw ? 'eye-off-outline' : 'eye-outline'} color={C.muted} />
            </Pressable>
          </View>
          {mode === 'signup' ? (
            <Input label="Confirm password" value={confirm} onChangeText={setConfirm}
              secureTextEntry={!showPw} placeholder="Repeat your password"
              autoCapitalize="none" />
          ) : null}
          <Button title={mode === 'signin' ? 'Sign in securely' : 'Create my account'}
            icon="arrow-forward" loading={busy} onPress={submit} />
          <View style={{ marginTop: 22, flexDirection: 'row', alignItems: 'center',
            gap: 9, justifyContent: 'center' }}>
            <Icon name="lock-closed-outline" size={14} color={C.muted} />
            <Text style={{ fontSize: 12, color: C.muted }}>Your health journey, your space.</Text>
          </View>
          <Text style={{ textAlign: 'center', fontSize: 11, lineHeight: 16,
            color: C.muted, marginTop: 20 }}>
            Appointments are stored on your device. Hospitals are not connected to this app.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
