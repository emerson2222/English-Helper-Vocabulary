import { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Modal, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { load, remove, update, Stats } from '../src/data/store';
import { fuzzyScore } from '../src/practice/logic';
import { c, f } from '../src/theme';
import { Button, IconButton, Screen } from '../src/components/ui';
import { Flag, Glyph } from '../src/components/Glyph';
import { router } from 'expo-router';
import { KeyboardSpace } from '../src/components/KeyboardSpace';

const hasWord = (w: Stats, query: string) => `${w.fr} ${w.en} ${w.rw}`.toLowerCase().split(/[^\p{L}]+/u).includes(query.trim().toLowerCase());

export default function Words() {
  const [scope, setScope] = useState<'all' | 'fr' | 'en' | 'rw'>('all');
  const search = useRef<TextInput>(null);
  const [words, setWords] = useState<Stats[]>([]);
  const [edit, setEdit] = useState<Stats | null>(null);
  const [query, setQuery] = useState('');
  const shown = !query.trim() ? words : words
    .map((w) => ({ w, score: Math.min(...(scope === 'all' ? [w.fr, w.en, w.rw] : [w[scope]]).map((t) => fuzzyScore(query, t) ?? 99)) - (hasWord(w, query) ? 0.5 : 0) }))
    .filter((x) => x.score < 99)
    .sort((a, b) => a.score - b.score)
    .map((x) => x.w);
  const reload = () => load().then(setWords);
  useEffect(() => { reload(); }, []);
  // Plain numbered text: readable by people and any AI tutor, and shareable to any app.
  const share = () => Share.share({
    title: 'My VocaLoop vocabulary',
    message: `You are my French tutor. Here is my vocabulary (${words.length} words). Quiz me, focusing on the ones I miss.\n\n` +
      words.map((w, i) => `${i + 1}. ${w.fr} = ${w.en}${w.rw ? `\n   Kinyarwanda: ${w.rw}` : ''}\n   Practised ${w.seen}x: ${w.correct} correct, ${w.incorrect} wrong, ${w.revealed} shown or almost`).join('\n'),
  }).catch(() => Alert.alert('Could not share the list.'));
  const done = () => { setEdit(null); reload(); };
  const save = () => {
    if (edit && edit.fr.trim() && edit.en.trim()) update(edit).then(done);
    else Alert.alert('French and English are required.');
  };
  const confirm = () => Alert.alert('Delete this word?', edit?.fr, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => edit && remove(edit.id).then(done) },
  ]);
  return (
    <Screen>
      <View style={s.header}>
        <IconButton icon="back" label="Back" onPress={() => router.back()} />
        <Text style={s.title}>My Words</Text>
        <Pressable accessibilityLabel="Search" onPress={() => (search.current as any)?.focus()} style={{ padding: 8 }}><Glyph name="search" /></Pressable>
      </View>
      <KeyboardSpace>
        <TextInput ref={search as any} style={s.input} value={query} onChangeText={setQuery} placeholder="Search words..." placeholderTextColor={c.muted} autoCorrect={false} />
        <View style={s.chips}>
          {([['all', 'All'], ['fr', 'French'], ['en', 'English'], ['rw', 'Kinyarwanda']] as const).map(([k, label]) => (
            <Pressable key={k} onPress={() => setScope(k)} style={[s.chip, scope === k && { backgroundColor: c.cyan }]}>
              <Text style={[s.chipText, scope === k && { color: c.app }]}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <FlatList data={shown} style={{ flex: 1 }} contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled"
          ListEmptyComponent={<Text style={s.en}>No matching word.</Text>} renderItem={({ item }) => (
            <Pressable onPress={() => setEdit(item)} style={s.row}>
              <Flag />
              <View style={{ flex: 1 }}><Text style={s.fr}>{item.fr}</Text><Text style={s.en}>{item.en}</Text></View>
              <Text style={s.more}>⋮</Text>
            </Pressable>
          )} />
        <View style={{ marginTop: 10 }}><Button title="Share Collection" variant="secondary" onPress={share} /></View>
      </KeyboardSpace>
      {edit && (
        <Modal transparent animationType="fade" onRequestClose={() => setEdit(null)}>
          <KeyboardSpace>
            <View style={s.backdrop}>
              <View style={s.box}>
                <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 12 }}>
                  {(['fr', 'en', 'rw'] as const).map((k) => (
                    <TextInput key={k} style={s.input} value={edit[k]} multiline={k === 'rw'} onChangeText={(v) => setEdit({ ...edit, [k]: v })} />
                  ))}
                  <Button title="Save" onPress={save} />
                  <Button title="Delete" variant="error" onPress={confirm} />
                  <Button title="Back" variant="secondary" onPress={() => setEdit(null)} />
                </ScrollView>
              </View>
            </View>
          </KeyboardSpace>
        </Modal>
      )}
    </Screen>
  );
}
const s = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(0,0,0,0.7)' },
  box: { maxHeight: '85%', gap: 12, padding: 16, borderRadius: 24, backgroundColor: c.app, borderWidth: 2, borderColor: c.border },
  input: { minHeight: 50, paddingHorizontal: 14, borderRadius: 14, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface, color: c.text, fontFamily: f.b, fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 14, borderWidth: 1.5, borderColor: c.border, backgroundColor: c.card },
  more: { color: c.text, fontSize: 20, fontFamily: f.k },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  title: { fontFamily: f.k, fontSize: 21, color: c.text },
  chips: { flexDirection: 'row', gap: 8, marginVertical: 12 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 14, backgroundColor: c.card },
  chipText: { fontFamily: f.x, fontSize: 12, color: c.text },
  fr: { color: c.text, fontFamily: f.x, fontSize: 16 },
  en: { color: c.text2, fontFamily: f.b, fontSize: 13 },
});
