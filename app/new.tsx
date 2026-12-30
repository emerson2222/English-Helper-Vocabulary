import { router } from 'expo-router';
import * as Speech from 'expo-speech';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { KeyboardSpace } from '../src/components/KeyboardSpace';
import { Glyph } from '../src/components/Glyph';
import { ExplainPanel } from '../src/components/ExplainPanel';
import { Button, IconButton, Screen } from '../src/components/ui';
import { sameWord } from '../src/practice/logic';
import { add, load } from '../src/data/store';
import { suggest } from '../src/services/ai';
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
  const [fr, setFr] = useState('');
  const [en, setEn] = useState('');
  const [rw, setRw] = useState('');
  const [error, setError] = useState('');
  const [hint, setHint] = useState('');
  const [explain, setExplain] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(() => { load().then((l) => setSaved(l.map((w) => w.fr))); }, []);
  const duplicate = !!fr.trim() && saved.some((w) => sameWord(w, fr));
  const edited = useRef({ en: false, rw: false });

  const changeFrench = (value: string) => {
    setFr(value);
    setError('');
    setHint('');
    if (!edited.current.en) setEn('');
    if (!edited.current.rw) setRw('');
  };

  // Suggest after a 700 ms pause. The cleanup discards responses for older input.
  useEffect(() => {
    if (fr.trim().length < 2) return;
    let current = true;
    const timer = setTimeout(() => {
      setHint('Suggesting...');
      suggest(fr, edited.current.en ? en : '')
        .then((r) => {
          if (!current) return;
          if (!edited.current.en) setEn(r.english);
          if (!edited.current.rw) setRw(r.kinyarwanda);
          setHint('');
        })
        .catch((e) => { if (current) setHint(e.message); });
    }, 700);
    return () => { current = false; clearTimeout(timer); };
  }, [fr]);

  const save = async () => {
    if (!fr.trim() || !en.trim()) return setError('Please enter both French and English.');
    if (saving) return;
    setSaving(true);
    try { await add(en.trim(), fr.trim(), rw.trim()); router.back(); }
    catch { setError('Could not save. Try again.'); setSaving(false); }
  };
  const speak = () => { Speech.stop(); if (fr.trim()) Speech.speak(fr, { language: 'fr-FR', rate: 0.92 }); };

  return (
    <Screen>
      <View style={s.header}>
        <IconButton icon="back" label="Back to home" onPress={() => router.back()} />
        <Text style={s.title}>New Voca</Text>
        <Pressable accessibilityLabel="AI help" onPress={() => setExplain(true)} style={s.robot}><Glyph name="robot" /></Pressable>
      </View>
      <KeyboardSpace>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, gap: 18 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10 }}>
            <View style={{ flex: 1 }}><Field label="FRENCH" placeholder="e.g. Le croissant" value={fr} onChangeText={changeFrench} autoFocus /></View>
            <Pressable accessibilityLabel="Speak French" onPress={speak} style={s.sound}><Glyph name="speaker" /></Pressable>
          </View>
          <Field label="ENGLISH" placeholder="e.g. Croissant" value={en} onChangeText={(v) => { edited.current.en = v !== ''; setEn(v); setError(''); }} />
          <Field label="KINYARWANDA (OPTIONAL)" placeholder="Meaning, context, or example..." value={rw} onChangeText={(v) => { edited.current.rw = v !== ''; setRw(v); }} multiline />
          <Pressable onPress={() => setExplain(true)} style={s.suggest}>
            <Glyph name="spark" />
            <View style={{ flex: 1 }}>
              <Text style={s.speak}>AI Suggestion</Text>
              <Text style={s.hint}>{hint || (en ? `${fr} means “${en}”.` : 'Type a French word to get help.')}</Text>
            </View>
            <Glyph name="next" />
          </Pressable>
          <Button title="Show Explanation" variant="secondary" onPress={() => setExplain(true)} />
          <Text style={[s.error, !error && { color: c.text2 }]}>{error || (duplicate ? 'You already saved this word.' : '')}</Text>
          <View style={{ flex: 1 }} />
          <View style={{ paddingBottom: 6 }}><Button title="Save" onPress={save} /></View>
        </ScrollView>
      </KeyboardSpace>
      {explain && <ExplainPanel french={fr} english={en} onClose={() => setExplain(false)} />}
    </Screen>
  );
}
const s = StyleSheet.create({
  robot: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: c.cyan, alignItems: 'center', justifyContent: 'center' },
  sound: { width: 54, height: 54, borderRadius: 16, borderWidth: 1.5, borderColor: c.border, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  suggest: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, borderWidth: 1.5, borderColor: c.border, backgroundColor: c.card },
  hint: { fontFamily: f.b, fontSize: 13, color: c.text2 },
  tools: { position: 'absolute', right: 0, top: -4, flexDirection: 'row', alignItems: 'center', gap: 14 },
  speak: { fontFamily: f.x, fontSize: 13, color: c.cyan },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 },
  title: { fontFamily: f.k, fontSize: 22, color: c.text },
  label: { fontFamily: f.x, fontSize: 12, letterSpacing: 0.8, color: c.text2 },
  input: { height: 54, paddingHorizontal: 16, borderRadius: 16, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface, color: c.text, fontFamily: f.b, fontSize: 17 },
  area: { height: 94, paddingTop: 12, textAlignVertical: 'top' },
  error: { minHeight: 18, color: c.red, fontFamily: f.b, fontSize: 14 },
});
