import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, Icon, Screen } from '../src/components/ui';
import { SyncSheet } from '../src/components/SyncSheet';
import { Library } from '../src/components/Library';
import { dayStreak, load } from '../src/data/store';
import { c, f } from '../src/theme';

export default function Welcome() {
  const [count, setCount] = useState(0);
  const [sync, setSync] = useState(false);
  const [list, setList] = useState(false);
  const [days, setDays] = useState(0);
  const refresh = useCallback(() => { load().then((l) => { setCount(l.length); setDays(dayStreak()); }); }, []);
  useFocusEffect(refresh);
  const sub = { fontFamily: f.b, color: c.text2 };
  return (
    <Screen style={{ justifyContent: 'space-between', paddingTop: 44, paddingBottom: 40 }}>
      <View style={{ alignItems: 'center' }}>
        <View style={{ marginBottom: 12 }}><Icon name="hero" /></View>
        <Pressable onLongPress={() => setSync(true)}><Text style={{ fontFamily: f.k, fontSize: 40, letterSpacing: -0.5, color: c.text }}>VocaLoop</Text></Pressable>
        <Text style={[sub, { marginTop: 4, fontSize: 16 }]}>Your personal vocabulary practice</Text>
      </View>
      <Pressable accessibilityLabel="Edit words" onPress={() => setList(true)} style={{ alignItems: 'center' }}>
        <Text style={{ fontFamily: f.k, fontSize: 52, color: c.text }}>{count}</Text>
        <Text style={[sub, { fontSize: 15 }]}>Vocabulary in your library</Text>
        {days > 0 && <Text style={[sub, { fontSize: 13, marginTop: 6 }]}>🔥 {days} day streak</Text>}
      </Pressable>
      <View style={{ gap: 16 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 36 }}>
          <Pressable onPress={() => router.push('/verbs')} hitSlop={10}>
            <Text style={{ fontFamily: f.x, fontSize: 15, color: c.cyan }}>Verbs ›</Text>
          </Pressable>
          <Pressable onPress={() => router.push('/talk')} hitSlop={10}>
            <Text style={{ fontFamily: f.x, fontSize: 15, color: c.cyan }}>Talk ›</Text>
          </Pressable>
        </View>
        <Button title="New Voca" icon="plus" onPress={() => router.push('/new')} />
        <Button title="Practice" icon="mic" variant="secondary" onPress={() => router.push('/practice')} />
      </View>
      {list && <Library onClose={() => { setList(false); refresh(); }} />}
      {sync && <SyncSheet onClose={() => { setSync(false); refresh(); }} />}
    </Screen>
  );
}
