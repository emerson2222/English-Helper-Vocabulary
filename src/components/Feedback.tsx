import { Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import type { Voca } from '../data/store';
import { c, f } from '../theme';
import { Button } from './ui';

const tones = {
  almost: { bg: '#2E2716', border: '#6B5A24', accent: '#FFC800', mark: '≈', ink: c.app, title: 'Almost!', button: 'primary' },
  correct: { bg: '#152B20', border: '#2C5E3A', accent: c.green, mark: '✓', ink: c.app, title: 'Correct!', button: 'success' },
  incorrect: { bg: '#2D181C', border: '#682D36', accent: c.red, mark: '!', ink: c.text, title: 'Not quite!', button: 'error' },
  revealed: { bg: '#182931', border: '#334A55', accent: c.cyan, mark: 'i', ink: c.app, title: 'Answer', button: 'primary' },
} as const;

export function Feedback({ result, item, given, listening, onContinue }: { result: keyof typeof tones; given: string; listening: boolean; item: Voca; onContinue: () => void }) {
  const t = tones[result];
  return (
    <Animated.View entering={FadeInDown.duration(220)} style={{ borderRadius: 24, borderWidth: 2, borderColor: t.border, backgroundColor: t.bg, padding: 18, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontFamily: f.k, fontSize: 16, color: t.ink }}>{t.mark}</Text>
        </View>
        <Text style={{ fontFamily: f.k, fontSize: 21, color: t.accent }}>{t.title}</Text>
      </View>
      <Text style={{ fontFamily: f.x, fontSize: 20, color: c.text }}>{item.fr}{listening ? ` — ${item.en}` : ''}</Text>
      {result === 'almost' && <Text style={{ fontFamily: f.b, fontSize: 14, color: c.text2 }}>You said or typed: {given}</Text>}
      {!!item.rw.trim() && <Text style={{ fontFamily: f.b, fontSize: 14, lineHeight: 19, color: '#C7D7DF', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)', paddingTop: 6 }}>{item.rw}</Text>}
      <Button title="Continue" variant={t.button} onPress={onContinue} />
    </Animated.View>
  );
}
