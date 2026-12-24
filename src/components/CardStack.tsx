import { StyleSheet, Text, View } from 'react-native';
import Animated, { SlideInRight, SlideOutLeft } from 'react-native-reanimated';
import { AiButton } from './AiButton';
import { c, f } from '../theme';

export function CardStack({ word, id, remaining, border, onExplain }: { word: string; id: number; remaining: number; border: string; onExplain: () => void }) {
  return (
    <View style={s.stage}>
      <View style={s.stack}>
        {remaining > 2 && <View style={[s.card, { opacity: 0.45, transform: [{ translateY: -16 }, { scale: 0.89 }] }]} />}
        {remaining > 1 && <View style={[s.card, { opacity: 0.72, transform: [{ translateY: -8 }, { scale: 0.945 }] }]} />}
        <Animated.View key={id} entering={SlideInRight.duration(300)} exiting={SlideOutLeft.duration(260)} style={[s.card, s.front, { borderColor: border }]}>
          <Text style={s.word}>{word}</Text>
          <AiButton onPress={onExplain} style={s.ai} />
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
  ai: { position: 'absolute', top: 12, right: 12, width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface, borderWidth: 1.5, borderColor: c.cyan, boxShadow: '0px 0px 14px rgba(41,190,255,0.45)' },
  word: { fontFamily: f.k, fontSize: 32, lineHeight: 40, color: c.text, textAlign: 'center' },
});
