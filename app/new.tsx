import { router } from 'expo-router';
import * as Speech from 'expo-speech';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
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
        <View style={{ width: 38 }} />
      </View>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, gap: 18 }}>
          <View>
            <Field label="FRENCH" placeholder="e.g. Le croissant" value={fr} onChangeText={changeFrench} autoFocus />
            <View style={s.tools}>
              <Pressable accessibilityLabel="Speak French" onPress={speak} hitSlop={6}><Text style={s.speak}>🔊 Speak</Text></Pressable>
              <Pressable accessibilityLabel="Explain with AI" onPress={() => setExplain(true)} hitSlop={8}>
                <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={c.cyan} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <Path d="M7 21v-4H5v-4H3l2-4a7 7 0 1 1 11 7v5" />
                  <Path d="M12 6l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" />
                </Svg>
              </Pressable>
            </View>
          </View>
          <Field label="ENGLISH" placeholder="e.g. Croissant" value={en} onChangeText={(v) => { edited.current.en = v !== ''; setEn(v); setError(''); }} />
          <Field label="KINYARWANDA (OPTIONAL)" placeholder="Meaning, context, or example..." value={rw} onChangeText={(v) => { edited.current.rw = v !== ''; setRw(v); }} multiline />
          <Text style={[s.error, !error && { color: c.text2 }]}>{error || (duplicate ? 'You already saved this word.' : hint)}</Text>
          <View style={{ flex: 1 }} />
          <View style={{ paddingBottom: 6 }}><Button title="Save" onPress={save} /></View>
        </ScrollView>
      </KeyboardAvoidingView>
      {explain && <ExplainPanel french={fr} english={en} onClose={() => setExplain(false)} />}
    </Screen>
  );
}
const s = StyleSheet.create({
  tools: { position: 'absolute', right: 0, top: -4, flexDirection: 'row', alignItems: 'center', gap: 14 },
  speak: { fontFamily: f.x, fontSize: 13, color: c.cyan },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 },
  title: { fontFamily: f.k, fontSize: 22, color: c.text },
  label: { fontFamily: f.x, fontSize: 12, letterSpacing: 0.8, color: c.text2 },
  input: { height: 54, paddingHorizontal: 16, borderRadius: 16, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface, color: c.text, fontFamily: f.b, fontSize: 17 },
  area: { height: 94, paddingTop: 12, textAlignVertical: 'top' },
  error: { minHeight: 18, color: c.red, fontFamily: f.b, fontSize: 14 },
});
