import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Glyph, GlyphName } from '../src/components/Glyph';
import { SyncSheet } from '../src/components/SyncSheet';
import { Icon, Screen } from '../src/components/ui';
import { dayStreak, load } from '../src/data/store';
import { supabase } from '../src/data/sync';
import { c, f } from '../src/theme';

export default function Welcome() {
  const [count, setCount] = useState(0);
  const [days, setDays] = useState(0);
  const [name, setName] = useState('');
  const [account, setAccount] = useState(false);
  const refresh = useCallback(() => {
    load().then((l) => { setCount(l.length); setDays(dayStreak()); });
    supabase?.auth.getSession().then(({ data }) => {
      const m = data.session?.user.user_metadata;
      setName(data.session ? String(m?.full_name ?? m?.username ?? '') : '');
    });
  }, []);
  useFocusEffect(refresh);
  const action = (label: string, icon: GlyphName, path: '/new' | '/practice' | '/verbs' | '/talk', primary = false) => (
    <Pressable onPress={() => router.push(path)} style={[s.action, primary && { backgroundColor: c.cyan }]}>
      <Glyph name={icon} color={primary ? c.app : c.cyan} />
      <Text style={[s.actionText, { color: primary ? c.app : c.cyan }]}>{label}</Text>
    </Pressable>
  );
  const stat = (icon: React.ReactNode, value: number, label: string, press?: () => void) => (
    <Pressable onPress={press} style={[s.card, s.stat]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>{icon}<Text style={s.number}>{value}</Text></View>
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );
  const nav = (label: string, icon: GlyphName, press?: () => void) => (
    <Pressable onPress={press} style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      <Glyph name={icon} color={press ? c.muted : c.cyan} />
      <Text style={[s.nav, !press && { color: c.cyan }]}>{label}</Text>
    </Pressable>
  );
  return (
    <Screen style={{ paddingBottom: 8 }}>
      <View style={s.top}>
        <View style={{ width: 34, height: 34, overflow: 'hidden' }}><Icon name="hero" size={34} /></View>
        <Text style={[s.brand, { flex: 1 }]}>VocaLoop</Text>
        <Pressable accessibilityLabel="Account" onPress={() => setAccount(true)} style={s.avatar}><Glyph name="user" color="#fff" /></Pressable>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
        <View style={{ paddingVertical: 22 }}>
          <Text style={s.hello}>Bonjour !</Text>
          <Text style={s.label}>Keep learning{name ? `, ${name}` : ''} ✨</Text>
        </View>
        <View style={s.pair}>
          {stat(<Glyph name="book" />, count, 'Words ›', () => router.push('/words'))}
          {stat(<Text style={{ fontSize: 22 }}>🔥</Text>, days, 'Day Streak')}
        </View>
        <View style={s.pair}>{action('New Voca', 'plus', '/new', true)}{action('Practice', 'play', '/practice')}</View>
        <View style={s.pair}>{action('Verbs', 'bank', '/verbs')}{action('Talk', 'chat', '/talk')}</View>
        <Pressable onPress={() => router.push('/practice')} style={[s.card, { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 }]}>
          <Glyph name="trophy" size={30} color="#FFC800" />
          <View style={{ flex: 1 }}>
            <Text style={s.actionText}>{days ? 'You’re doing great!' : 'Ready to start?'}</Text>
            <Text style={[s.label, { fontSize: 12 }]}>Keep going to reach fluency.</Text>
          </View>
          <Glyph name="next" />
        </Pressable>
      </ScrollView>
      <View style={s.bar}>
        {nav('Home', 'home')}{nav('My Words', 'book', () => router.push('/words'))}{nav('Verbs', 'bank', () => router.push('/verbs'))}{nav('Talk', 'chat', () => router.push('/talk'))}
      </View>
      {account && <SyncSheet onClose={() => { setAccount(false); refresh(); }} />}
    </Screen>
  );
}
const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brand: { fontFamily: f.k, fontSize: 20, color: c.text },
  avatar: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: c.cyan, alignItems: 'center', justifyContent: 'center' },
  hello: { fontFamily: f.k, fontSize: 30, color: c.text },
  label: { fontFamily: f.b, fontSize: 14, color: c.text2 },
  pair: { flexDirection: 'row', gap: 12 },
  card: { borderRadius: 18, borderWidth: 1.5, borderColor: c.border, backgroundColor: c.card },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 16 },
  number: { fontFamily: f.k, fontSize: 28, color: c.text },
  action: { flex: 1, height: 60, borderRadius: 30, borderWidth: 2, borderColor: c.cyan, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  actionText: { fontFamily: f.x, fontSize: 16, color: c.text },
  bar: { flexDirection: 'row', paddingTop: 10, borderTopWidth: 1, borderColor: c.border },
  nav: { fontFamily: f.x, fontSize: 11, color: c.muted },
});
