import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Forms, PRONOUNS, Tense, TENSES } from '../data/verbs';
import { c, f } from '../theme';

export function TensePager({ forms, onChange }: { forms: Forms; onChange?: (f: Forms) => void }) {
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const keys = Object.keys(TENSES) as Tense[];
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ gap: 10 }}>
      <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / (width || 1)))}>
        {keys.map((k) => (
          <View key={k} style={{ width }}>
            <View style={s.card}>
              <Text style={s.title}>{TENSES[k]}</Text>
              {PRONOUNS.map((p, i) => onChange ? (
                <TextInput key={p} style={s.input} value={forms[k][i]} placeholder={`${p} …`} placeholderTextColor={c.muted} autoCapitalize="none" autoCorrect={false}
                  onChangeText={(v) => onChange({ ...forms, [k]: forms[k].map((x, n) => (n === i ? v : x)) })} />
              ) : <Text key={p} selectable style={s.form}>{forms[k][i]}</Text>)}
            </View>
          </View>
        ))}
      </ScrollView>
      <Text style={s.dots}>{keys.map((_, i) => (i === page ? '●' : '○')).join(' ')}   swipe</Text>
    </View>
  );
}
const s = StyleSheet.create({
  card: { gap: 8, padding: 16, borderRadius: 26, borderWidth: 2, borderColor: c.border, backgroundColor: c.card },
  title: { fontFamily: f.k, fontSize: 19, color: c.cyan, textAlign: 'center' },
  input: { height: 42, paddingHorizontal: 12, paddingVertical: 0, borderRadius: 12, borderWidth: 1.5, borderColor: c.border, backgroundColor: c.surface, color: c.text, fontFamily: f.b, fontSize: 16 },
  form: { fontFamily: f.x, fontSize: 18, color: c.text, textAlign: 'center', paddingVertical: 3 },
  dots: { color: c.text2, fontFamily: f.b, fontSize: 13, textAlign: 'center' },
});
