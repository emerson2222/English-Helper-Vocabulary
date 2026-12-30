import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { load, remove, update, Stats } from '../data/store';
import { fuzzyScore } from '../practice/logic';
import { c, f } from '../theme';
import { Button } from './ui';
import { KeyboardSpace } from './KeyboardSpace';

const hasWord = (w: Stats, query: string) => `${w.fr} ${w.en} ${w.rw}`.toLowerCase().split(/[^\p{L}]+/u).includes(query.trim().toLowerCase());

export function Library({ onClose }: { onClose: () => void }) {
  const [words, setWords] = useState<Stats[]>([]);
  const [edit, setEdit] = useState<Stats | null>(null);
  const [query, setQuery] = useState('');
  const shown = !query.trim() ? words : words
    .map((w) => ({ w, score: Math.min(...[w.fr, w.en, w.rw].map((t) => fuzzyScore(query, t) ?? 99)) - (hasWord(w, query) ? 0.5 : 0) }))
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
    <Modal transparent animationType="fade" onRequestClose={edit ? () => setEdit(null) : onClose}>
      <KeyboardSpace><View style={s.backdrop}>
        <View style={s.box}>
          {edit ? (
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 12 }}>
              {(['fr', 'en', 'rw'] as const).map((k) => (
                <TextInput key={k} style={s.input} value={edit[k]} multiline={k === 'rw'} onChangeText={(v) => setEdit({ ...edit, [k]: v })} />
              ))}
              <Button title="Save" onPress={save} />
              <Button title="Delete" variant="error" onPress={confirm} />
              <Button title="Back" variant="secondary" onPress={() => setEdit(null)} />
            </ScrollView>
          ) : (
            <>
              <TextInput style={s.input} value={query} onChangeText={setQuery} placeholder="🔍 Search any language..." placeholderTextColor={c.muted} autoCorrect={false} />
              <FlatList style={{ flexShrink: 1 }} keyboardShouldPersistTaps="handled" data={shown}
                ListEmptyComponent={<Text style={s.en}>No matching word.</Text>} keyExtractor={(w) => w.id} renderItem={({ item }) => (
                <Pressable onPress={() => setEdit(item)} style={s.row}>
                  <Text style={s.fr}>{item.fr}</Text>
                  <Text style={s.en}>{item.en}</Text>
                </Pressable>
              )} />
              <Button title="Share list" onPress={share} />
              <Button title="Close" variant="secondary" onPress={onClose} />
            </>
          )}
        </View>
      </View></KeyboardSpace>
    </Modal>
  );
}
const s = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(0,0,0,0.7)' },
  box: { maxHeight: '85%', gap: 12, padding: 16, borderRadius: 24, backgroundColor: c.app, borderWidth: 2, borderColor: c.border },
  input: { minHeight: 50, paddingHorizontal: 14, borderRadius: 14, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface, color: c.text, fontFamily: f.b, fontSize: 16 },
  row: { paddingVertical: 9, borderBottomWidth: 1, borderColor: c.border },
  fr: { color: c.text, fontFamily: f.x, fontSize: 16 },
  en: { color: c.text2, fontFamily: f.b, fontSize: 13 },
});
