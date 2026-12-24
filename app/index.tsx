import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, Icon, Screen } from '../src/components/ui';
import { SyncSheet } from '../src/components/SyncSheet';
import { load } from '../src/data/store';
import { c, f } from '../src/theme';

export default function Welcome() {
  const [count, setCount] = useState(0);
  const [sync, setSync] = useState(false);
  const refresh = useCallback(() => { load().then((l) => setCount(l.length)); }, []);
  useFocusEffect(refresh);
  const sub = { fontFamily: f.b, color: c.text2 };
  return (
    <Screen style={{ justifyContent: 'space-between', paddingTop: 44, paddingBottom: 40 }}>
      <View style={{ alignItems: 'center' }}>
        <View style={{ marginBottom: 12 }}><Icon name="hero" /></View>
        <Pressable onLongPress={() => setSync(true)}><Text style={{ fontFamily: f.k, fontSize: 40, letterSpacing: -0.5, color: c.text }}>VocaLoop</Text></Pressable>
        <Text style={[sub, { marginTop: 4, fontSize: 16 }]}>Your personal vocabulary practice</Text>
      </View>
      <View style={{ alignItems: 'center' }}>
        <Text style={{ fontFamily: f.k, fontSize: 52, color: c.text }}>{count}</Text>
        <Text style={[sub, { fontSize: 15 }]}>Vocabulary in your library</Text>
      </View>
      <View style={{ gap: 16 }}>
        <Button title="New Voca" icon="plus" onPress={() => router.push('/new')} />
        <Button title="Practice" icon="mic" variant="secondary" onPress={() => router.push('/practice')} />
      </View>
      {sync && <SyncSheet onClose={() => { setSync(false); refresh(); }} />}
    </Screen>
  );
}
