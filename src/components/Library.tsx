import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { load, remove, update, Stats } from '../data/store';
import { c, f } from '../theme';
import { Button } from './ui';

export function Library({ onClose }: { onClose: () => void }) {
  const [words, setWords] = useState<Stats[]>([]);
  const [edit, setEdit] = useState<Stats | null>(null);
  const reload = () => load().then(setWords);
  useEffect(() => { reload(); }, []);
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
      <View style={s.backdrop}>
        <View style={s.box}>
          {edit ? (
            <>
              {(['fr', 'en', 'rw'] as const).map((k) => (
                <TextInput key={k} style={s.input} value={edit[k]} multiline={k === 'rw'} onChangeText={(v) => setEdit({ ...edit, [k]: v })} />
              ))}
              <Button title="Save" onPress={save} />
              <Button title="Delete" variant="error" onPress={confirm} />
              <Button title="Back" variant="secondary" onPress={() => setEdit(null)} />
            </>
          ) : (
            <>
              <FlatList data={words} keyExtractor={(w) => w.id} renderItem={({ item }) => (
                <Pressable onPress={() => setEdit(item)} style={s.row}>
                  <Text style={s.fr}>{item.fr}</Text>
                  <Text style={s.en}>{item.en}</Text>
                </Pressable>
              )} />
              <Button title="Close" variant="secondary" onPress={onClose} />
            </>
          )}
        </View>
      </View>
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
