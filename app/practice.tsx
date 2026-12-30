import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated as Native, Pressable, StyleSheet, Text, View } from 'react-native';
import { KeyboardSpace } from '../src/components/KeyboardSpace';
import { ScrollView } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { ExplainPanel } from '../src/components/ExplainPanel';
import { CardStack } from '../src/components/CardStack';
import { Controls } from '../src/components/Controls';
import { Feedback } from '../src/components/Feedback';
import { Button, Icon, IconButton, Screen } from '../src/components/ui';
import { usePractice } from '../src/practice/usePractice';
import { c, f } from '../src/theme';

export default function PracticeScreen() {
  const p = usePractice();
  const progress = useSharedValue(0);
  useEffect(() => { progress.value = withTiming(p.total ? p.index / p.total : 0, { duration: 380 }); }, [p.index, p.total]);
  const fill = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  const shake = useRef(new Native.Value(0)).current;
  const [explain, setExplain] = useState(false);
  useEffect(() => {
    if (!p.result || !p.jolt) return;
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (!reduced) Native.sequence([-16, 14, -11, 8, -4, 0].map((x) => Native.timing(shake, { toValue: x, duration: 55, useNativeDriver: true }))).start();
    });
  }, [p.result]);
  // Opening the explanation shows the French word, so it counts as revealing the answer.
  const openExplain = () => { if (!p.result) p.peek(); setExplain(true); };

  if (p.complete) return (
    <Screen style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="done" />
      <Text style={[s.heading, { fontSize: 30, marginTop: 20 }]}>Session Complete!</Text>
      <Text style={s.sub}>All cards practiced</Text>
      <View style={{ alignSelf: 'stretch' }}><Button title="Replay" onPress={p.restart} />
        <View style={{ marginTop: 16 }}><Button title="Done" variant="secondary" onPress={() => router.back()} /></View></View>
    </Screen>
  );

  const border = p.result === 'correct' ? c.green : p.result === 'incorrect' ? c.red : c.border;
  return (
    <Screen style={{ paddingBottom: 24 }}>
      <Native.View style={{ flex: 1, transform: [{ translateX: shake }] }}><KeyboardSpace>
        <View style={s.header}>
          <IconButton icon="close" label="Close practice" onPress={() => router.back()} />
          <View style={s.track}>
            <Animated.View style={[{ height: '100%' }, fill]}>
              <LinearGradient colors={['#1CE8F5', c.cyan]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1, borderRadius: 8 }}>
                <View style={s.shine} />
              </LinearGradient>
            </Animated.View>
          </View>
          <Pressable accessibilityLabel="Switch practice mode" onPress={p.toggleMode} style={s.switch}><Icon name="refreshSm" color={c.cyan} /></Pressable>
          <View style={s.badge}><Icon name="badge" /><Text style={s.count}>{p.total - p.index}</Text></View>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
        <View style={s.headingRow}>
          <Text style={s.heading}>{p.mode === 'speak' ? 'Say this in French' : p.mode === 'type' ? 'Type this in French' : 'What did you hear?'}</Text>
          <Text style={s.pill}>{p.mode.toUpperCase()}</Text>
        </View>
        {p.item && <CardStack id={p.index} word={p.mode === 'listen' && !p.result ? '🔊' : p.item.en} remaining={p.total - p.index} border={border} onExplain={openExplain} />}
        {p.item && (p.result ? <Feedback result={p.result} item={p.item} given={p.given} listening={p.mode === 'listen'} onContinue={p.next} /> : <Controls p={p} />)}
      </ScrollView>
      </KeyboardSpace></Native.View>
      {explain && p.item && <ExplainPanel french={p.item.fr} english={p.item.en} onClose={() => setExplain(false)} />}
    </Screen>
  );
}
const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  track: { flex: 1, height: 16, borderRadius: 8, backgroundColor: '#24363F', overflow: 'hidden' },
  shine: { position: 'absolute', top: 3, left: 8, right: 8, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)' },
  switch: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, minWidth: 32 },
  count: { fontFamily: f.k, fontSize: 17, color: '#FF66C4' },
  headingRow: { marginTop: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heading: { fontFamily: f.k, fontSize: 25, letterSpacing: -0.3, color: c.text },
  pill: { fontFamily: f.k, fontSize: 11, letterSpacing: 0.9, color: c.cyan, backgroundColor: c.surface, borderWidth: 1.5, borderColor: c.border, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, overflow: 'hidden' },
  sub: { fontFamily: f.b, fontSize: 16, color: c.text2, marginTop: 8, marginBottom: 40 },
});
