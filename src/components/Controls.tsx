import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import type { Practice } from '../practice/usePractice';
import { c, f } from '../theme';
import { Button, Icon, Press3D } from './ui';

function Bar({ delay }: { delay: number }) {
  const h = useSharedValue(8);
  useEffect(() => { h.value = withDelay(delay, withRepeat(withTiming(26, { duration: 375 }), -1, true)); }, []);
  const style = useAnimatedStyle(() => ({ height: h.value }));
  return <Animated.View style={[{ width: 4, borderRadius: 2, backgroundColor: c.app }, style]} />;
}

export function Controls({ p }: { p: Practice }) {
  const replay = (size: number) => (
    <Press3D label="Listen to French pronunciation" onPress={p.replay} onLongPress={p.slow} face={c.app} shadow="#1E2D34" depth={6} style={[s.replay, { width: size, height: size }]}>
      <Icon name={size > 60 ? 'refresh' : 'refreshMd'} color={c.cyan} />
    </Press3D>
  );
  return (
    <View style={{ alignItems: 'center', gap: 12 }}>
      {p.mode === 'speak' ? (
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <Press3D label="Speak French translation" onPress={p.mic} disabled={!p.supported} face={p.listening ? '#49C8FF' : c.cyan} shadow={c.cyanDark} depth={6} style={s.mic}>
            {p.listening ? (
              <View style={s.wave}>{[0, 100, 200, 300, 400, 300, 200, 100, 0].map((d, i) => <Bar key={i} delay={d} />)}</View>
            ) : <Icon name="micFill" color={c.app} />}
          </Press3D>
          {replay(74)}
        </View>
      ) : p.mode === 'listen' ? (
        <View style={{ width: '100%', gap: 10 }}>
          {p.choices.map((en) => <Button key={en} title={en} variant="secondary" onPress={() => p.choose(en)} />)}
          <View style={{ alignSelf: 'center' }}>{replay(56)}</View>
        </View>
      ) : (
        <View style={{ width: '100%', gap: 10 }}>
          <TextInput autoFocus value={p.answer} onChangeText={p.setAnswer} onSubmitEditing={p.check} placeholder="Type in French..." placeholderTextColor={c.muted} autoCorrect={false} style={s.input} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><Button title="Check" onPress={p.check} /></View>
            {replay(56)}
          </View>
        </View>
      )}
      <Pressable onPress={p.reveal} hitSlop={8}><Text style={s.show}>SHOW</Text></Pressable>
      <Text style={s.note}>{p.note}</Text>
    </View>
  );
}
const s = StyleSheet.create({
  mic: { width: 184, height: 74, borderRadius: 22 },
  replay: { borderRadius: 22, borderWidth: 2, borderColor: c.border },
  wave: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 28 },
  input: { height: 56, paddingHorizontal: 18, borderRadius: 18, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface, color: c.text, fontFamily: f.b, fontSize: 18 },
  show: { color: c.muted, fontFamily: f.x, fontSize: 14, letterSpacing: 1.1, paddingVertical: 4 },
  note: { minHeight: 18, color: c.text2, fontFamily: f.b, fontSize: 12, textAlign: 'center' },
});
