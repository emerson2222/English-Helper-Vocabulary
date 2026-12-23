import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { Button, IconButton, Screen } from '../src/components/ui';
import { add } from '../src/data/store';
import { c, f } from '../src/theme';

function Field({ label, ...props }: TextInputProps & { label: string }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: 7 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput {...props} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} placeholderTextColor={c.muted}
        style={[s.input, props.multiline && s.area, focus && { borderColor: c.cyan, backgroundColor: '#1D313A' }]} />
    </View>
  );
}

export default function NewVoca() {
  const [en, setEn] = useState('');
  const [fr, setFr] = useState('');
  const [rw, setRw] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const save = async () => {
    if (!en.trim() || !fr.trim()) return setError('Please enter both English and French.');
    if (saving) return;
    setSaving(true);
    try { await add(en.trim(), fr.trim(), rw.trim()); router.back(); }
    catch { setError('Could not save. Try again.'); setSaving(false); }
  };
  return (
    <Screen>
      <View style={s.header}>
        <IconButton icon="back" label="Back to home" onPress={() => router.back()} />
        <Text style={s.title}>New Voca</Text>
        <View style={{ width: 38 }} />
      </View>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, gap: 18 }}>
          <Field label="ENGLISH" placeholder="e.g. Croissant" value={en} onChangeText={setEn} autoFocus />
          <Field label="FRENCH" placeholder="e.g. Le croissant" value={fr} onChangeText={setFr} />
          <Field label="KINYARWANDA (OPTIONAL)" placeholder="Meaning, context, or example..." value={rw} onChangeText={setRw} multiline />
          <Text style={s.error}>{error}</Text>
          <View style={{ flex: 1 }} />
          <View style={{ paddingBottom: 6 }}><Button title="Save" onPress={save} /></View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 },
  title: { fontFamily: f.k, fontSize: 22, color: c.text },
  label: { fontFamily: f.x, fontSize: 12, letterSpacing: 0.8, color: c.text2 },
  input: { height: 54, paddingHorizontal: 16, borderRadius: 16, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface, color: c.text, fontFamily: f.b, fontSize: 17 },
  area: { height: 94, paddingTop: 12, textAlignVertical: 'top' },
  error: { minHeight: 18, color: c.red, fontFamily: f.b, fontSize: 14 },
});
