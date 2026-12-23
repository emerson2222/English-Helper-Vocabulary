import { StyleSheet, Text, View } from 'react-native';
import Animated, { SlideInRight, SlideOutLeft } from 'react-native-reanimated';
import { c, f } from '../theme';

export function CardStack({ word, id, remaining, border }: { word: string; id: number; remaining: number; border: string }) {
  return (
    <View style={s.stage}>
      <View style={s.stack}>
        {remaining > 2 && <View style={[s.card, { opacity: 0.45, transform: [{ translateY: -16 }, { scale: 0.89 }] }]} />}
        {remaining > 1 && <View style={[s.card, { opacity: 0.72, transform: [{ translateY: -8 }, { scale: 0.945 }] }]} />}
        <Animated.View key={id} entering={SlideInRight.duration(300)} exiting={SlideOutLeft.duration(260)} style={[s.card, s.front, { borderColor: border }]}>
          <Text style={s.word}>{word}</Text>
        </Animated.View>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  stage: { flex: 1, minHeight: 200, alignItems: 'center', justifyContent: 'center', paddingVertical: 14 },
  stack: { width: 266, height: '100%', maxHeight: 278 },
  card: { ...StyleSheet.absoluteFill, borderRadius: 26, borderWidth: 2, borderColor: c.border, backgroundColor: c.card },
  front: { alignItems: 'center', justifyContent: 'center', padding: 20, boxShadow: '0px 12px 28px rgba(0,0,0,0.28)' },
  word: { fontFamily: f.k, fontSize: 32, lineHeight: 40, color: c.text, textAlign: 'center' },
});
