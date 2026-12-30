import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Forms, PRONOUNS, Tense, TENSES } from '../data/verbs';
import { c, f } from '../theme';

export function TensePager({ forms, onChange }: { forms: Forms; onChange?: (f: Forms) => void }) {
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const [all, setAll] = useState(false);
  const keys = Object.keys(TENSES) as Tense[];
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ gap: 10 }}>
      <ScrollView horizontal={!all} scrollEnabled={!all} pagingEnabled={!all} showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / (width || 1)))}>
        {keys.map((k) => (
          <View key={k} style={{ width, marginBottom: all ? 10 : 0 }}>
            <View style={s.card}>
              <Text style={s.title}>{TENSES[k]}</Text>
              {PRONOUNS.map((p, i) => (
                <View key={p} style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={s.pronoun}>{p}</Text>
                  {onChange ? (
                    <TextInput style={[s.input, { flex: 1 }]} value={forms[k][i]} placeholder="…" placeholderTextColor={c.muted} autoCapitalize="none" autoCorrect={false}
                      onChangeText={(v) => onChange({ ...forms, [k]: forms[k].map((x, n) => (n === i ? v : x)) })} />
                  ) : <Text selectable style={s.form}>{forms[k][i].replace(/^(j[’']|(je|tu|il\/elle|il|elle|nous|vous|ils\/elles|ils|elles) )/i, '')}</Text>}
                </View>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
      <Pressable onPress={() => setAll(!all)} style={s.all}>
        <Text style={s.dots}>{all ? 'Show one tense' : `${keys.map((_, i) => (i === page ? '●' : '○')).join(' ')}   View All Tenses`}</Text>
      </Pressable>
    </View>
  );
}
const s = StyleSheet.create({
  card: { gap: 8, padding: 16, borderRadius: 26, borderWidth: 2, borderColor: c.border, backgroundColor: c.card },
  title: { fontFamily: f.k, fontSize: 19, color: c.cyan, textAlign: 'center' },
  input: { height: 42, paddingHorizontal: 12, paddingVertical: 0, borderRadius: 12, borderWidth: 1.5, borderColor: c.border, backgroundColor: c.surface, color: c.text, fontFamily: f.b, fontSize: 16 },
  form: { flex: 1, fontFamily: f.x, fontSize: 17, color: c.cyan, paddingVertical: 2 },
  pronoun: { width: 84, fontFamily: f.x, fontSize: 15, color: c.text },
  all: { borderRadius: 20, borderWidth: 1.5, borderColor: c.cyan, paddingVertical: 9 },
  dots: { color: c.text2, fontFamily: f.b, fontSize: 13, textAlign: 'center' },
});
