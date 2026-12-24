import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { healthTips, faqs } from '../data/content';
import { useApp } from '../context/AppContext';
import { C } from '../theme';
import { Card, Heading, Icon, Label, Page, s } from '../components/UI';

export default function Wellness() {
  const { go } = useApp();
  return (
    <Page>
      <Heading title="Wellness & you" subtitle="Feel better, one healthy habit at a time" />
      <LinearGradient colors={['#E6FAF5', '#EAF1FF']}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={{ padding: 23, borderRadius: 25, marginBottom: 24,
          flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <View style={{ borderRadius: 9, backgroundColor: C.white,
            paddingHorizontal: 10, paddingVertical: 6, alignSelf: 'flex-start' }}>
            <Text style={{ fontSize: 10, fontWeight: '900', color: C.green }}>
              YOUR DAILY WELLNESS
            </Text>
          </View>
          <Text style={[s.h2, { marginTop: 15, lineHeight: 27 }]}>
            A healthier you begins today
          </Text>
          <Text style={[s.sub, { marginTop: 8, color: C.ink, fontSize: 12 }]}>
            Learn about wellness, screening, and everyday self-care.
          </Text>
        </View>
        <View style={{ width: 76, height: 76, borderRadius: 25,
          backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="leaf-outline" size={42} color={C.accent} />
        </View>
      </LinearGradient>

      <Label>Healthy living tips</Label>
      {healthTips.map((tip, index) => (
        <Card key={tip.id} style={{ flexDirection: 'row', gap: 14 }}>
          <View style={{ width: 51, height: 51, borderRadius: 17,
            backgroundColor: index % 3 === 0 ? C.primarySoft
              : index % 3 === 1 ? C.accentSoft : C.orangeSoft,
            justifyContent: 'center', alignItems: 'center' }}>
            <Icon name={tip.icon} size={25} color={index % 3 === 0 ? C.primary
              : index % 3 === 1 ? C.accent : C.orange} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 10, color: C.primary, fontWeight: '900',
              letterSpacing: 0.7, marginBottom: 5 }}>
              {tip.category.toUpperCase()}
            </Text>
            <Text style={s.cardTitle}>{tip.title}</Text>
            <Text style={[s.sub, { fontSize: 12, marginTop: 6 }]}>{tip.body}</Text>
          </View>
        </Card>
      ))}

      <Label action="View all" onAction={() => go({ name: 'faq' })}>Common questions</Label>
      {faqs.slice(0, 2).map(item => (
        <Pressable accessibilityRole="button" key={item.q}
          onPress={() => go({ name: 'faq' })}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Icon name="help-circle-outline" color={C.primary} size={22} />
            <Text style={[s.cardTitle, { flex: 1 }]}>{item.q}</Text>
            <Icon name="chevron-forward" color={C.muted} size={18} />
          </Card>
        </Pressable>
      ))}
      <Pressable accessibilityRole="button" onPress={() => go({ name: 'support' })}
        style={{ borderRadius: 20, padding: 20, flexDirection: 'row', gap: 14,
          alignItems: 'center', marginTop: 12, backgroundColor: C.primarySoft }}>
        <View style={{ backgroundColor: C.white, borderRadius: 16, padding: 12 }}>
          <Icon name="headset-outline" size={26} color={C.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.cardTitle}>Need help with a booking?</Text>
          <Text style={[s.textSmall, { marginTop: 4 }]}>Find answers or save a support request</Text>
        </View>
        <Icon name="arrow-forward" color={C.primary} />
      </Pressable>
      <Text style={{ fontSize: 11, textAlign: 'center', lineHeight: 17,
        color: C.muted, marginTop: 21 }}>
        General wellness information only, not a substitute for medical advice.
      </Text>
    </Page>
  );
}
