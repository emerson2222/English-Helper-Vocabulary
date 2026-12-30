import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, BackHandler, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardSpace } from '../src/components/KeyboardSpace';
import { Glyph } from '../src/components/Glyph';
import { TensePager } from '../src/components/TensePager';
import { Button, IconButton, Screen } from '../src/components/ui';
import { conjugate, fill, Forms, listVerbs, newVerb, removeVerb, saveVerb, Verb } from '../src/data/verbs';
import { sameWord } from '../src/practice/logic';
import { c, f } from '../src/theme';

export default function Verbs() {
  const [tab, setTab] = useState<'mine' | 'ai'>('mine');
  const [verbs, setVerbs] = useState(listVerbs);
  const [draft, setDraft] = useState<Verb>(() => newVerb());
  const [query, setQuery] = useState('');
  const [ai, setAi] = useState<{ infinitive: string; tenses: Forms } | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  // Ask before unsaved typing is thrown away.
  const dirty = () => {
    const saved = verbs.find((v) => v.id === draft.id);
    return JSON.stringify([draft.infinitive, draft.tenses]) !== JSON.stringify(saved ? [saved.infinitive, saved.tenses] : ['', newVerb().tenses]);
  };
  const leave = (go: () => void) => !dirty() ? go() : Alert.alert('Discard unsaved changes?', draft.infinitive, [
    { text: 'Keep editing', style: 'cancel' },
    { text: 'Discard', style: 'destructive', onPress: go },
  ]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { leave(() => router.back()); return true; });
    return () => sub.remove();
  });
  const latest = useRef('');
  const find = (name: string) => verbs.find((v) => sameWord(v.infinitive, name));
  const store = (v: Verb) => { saveVerb(v); setVerbs(listVerbs()); setNote('Saved.'); };
  const run = async (name: string, done: (r: { infinitive: string; tenses: Forms }) => void) => {
    if (!name.trim()) return setNote('Type a verb first.');
    if (busy) return;
    setBusy(true); setNote('Thinking...');
    try { done(await conjugate(name)); setNote('AI can make mistakes. Check the forms.'); }
    catch (e: any) { setNote(e.message); }
    setBusy(false);
  };
  // Only empty boxes are filled; edits made while waiting are kept.
  const complete = () => {
    const id = draft.id;
    run(draft.infinitive, (r) => setDraft((d) => (d.id === id ? { ...d, tenses: fill(d.tenses, r.tenses) } : d)));
  };
  const save = () => {
    if (!draft.infinitive.trim()) return setNote('Type a verb first.');
    const other = find(draft.infinitive);
    if (other && other.id !== draft.id) return setNote('You already saved this verb. Tap it above.');
    store(draft);
  };
  const saveAi = () => {
    if (!ai) return;
    const old = find(ai.infinitive);
    store(old ? { ...old, tenses: fill(old.tenses, ai.tenses) } : { ...newVerb(ai.infinitive), tenses: ai.tenses });
  };
  const remove = () => Alert.alert('Delete this verb?', draft.infinitive, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => { removeVerb(draft.id); setVerbs(listVerbs()); setDraft(newVerb()); setNote(''); } },
  ]);
  const chip = (label: string, on: boolean, press: () => void, key = label) => (
    <Pressable key={key} onPress={press} style={[s.chip, on && { borderColor: c.cyan }]}><Text style={s.chipText}>{label}</Text></Pressable>
  );

  return (
    <Screen>
      <View style={s.header}>
        <IconButton icon="back" label="Back to home" onPress={() => leave(() => router.back())} />
        <Text style={s.title}>Verbs</Text>
        <Pressable accessibilityLabel="AI Conjugation" onPress={() => { setTab('ai'); setNote(''); }} style={s.spark}><Glyph name="spark" /></Pressable>
      </View>
      <KeyboardSpace>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 14, paddingBottom: 8 }}>
          <View style={s.segment}>
            {([['mine', 'My Verbs'], ['ai', 'AI Conjugation']] as const).map(([k, label]) => (
              <Pressable key={k} onPress={() => { setTab(k); setNote(''); }} style={[s.half, tab === k && { backgroundColor: c.cyan }]}>
                <Text style={[s.chipText, tab === k && { color: c.app }]}>{label}</Text>
              </Pressable>
            ))}
          </View>
          {tab === 'mine' ? (
            <>
              <Pressable onPress={() => setOpen(!open)} style={s.select}>
                <Text style={[s.chipText, { flex: 1 }]}>{draft.infinitive || 'Choose a verb'}</Text>
                {verbs.some((v) => v.id === draft.id) && <Text style={s.saved}>Saved</Text>}
                <Glyph name="down" size={18} />
              </Pressable>
              {open && (
                <View style={[s.row, { flexWrap: 'wrap' }]}>
                  {chip('+ New', false, () => leave(() => { setDraft(newVerb()); setNote(''); setOpen(false); }))}
                  {verbs.map((v) => chip(v.infinitive, v.id === draft.id, () => { if (v.id !== draft.id) leave(() => { setDraft(v); setNote(''); setOpen(false); }); }, v.id))}
                </View>
              )}
              <TextInput style={s.input} value={draft.infinitive} onChangeText={(infinitive) => setDraft({ ...draft, infinitive })} placeholder="Verb, e.g. parler" placeholderTextColor={c.muted} autoCapitalize="none" />
              <TensePager key={draft.id} forms={draft.tenses} onChange={(tenses) => setDraft({ ...draft, tenses })} />
              <Text style={s.note}>{note}</Text>
              <Button title="Ask AI to complete" variant="secondary" onPress={complete} />
              <Button title="Save" onPress={save} />
              {verbs.some((v) => v.id === draft.id) && <Button title="Delete" variant="error" onPress={remove} />}
            </>
          ) : (
            <>
              <TextInput style={s.input} value={query} onChangeText={(v) => { latest.current = v; setQuery(v); setAi(null); }} placeholder="Verb, e.g. aller" placeholderTextColor={c.muted} autoCapitalize="none" />
              <Button title="Generate" variant="secondary" onPress={() => run(query, (r) => { if (latest.current === query) setAi(r); })} />
              <Text style={s.note}>{note}</Text>
              {ai && (
                <>
                  <TensePager key={ai.infinitive} forms={ai.tenses} />
                  <Button title="Save to Mine" onPress={saveAi} />
                </>
              )}
            </>
          )}
        </ScrollView>
      </KeyboardSpace>
    </Screen>
  );
}
const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  title: { fontFamily: f.k, fontSize: 22, color: c.text },
  row: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  spark: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: c.cyan, alignItems: 'center', justifyContent: 'center' },
  segment: { flexDirection: 'row', borderRadius: 22, backgroundColor: c.card },
  half: { flex: 1, alignItems: 'center', paddingVertical: 11, borderRadius: 22 },
  select: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 50, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1.5, borderColor: c.border, backgroundColor: c.surface },
  saved: { fontFamily: f.x, fontSize: 12, color: c.cyan, backgroundColor: c.card, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10, overflow: 'hidden' },
  chip: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 16, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface },
  chipText: { fontFamily: f.x, fontSize: 14, color: c.text },
  input: { height: 50, paddingHorizontal: 16, borderRadius: 16, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface, color: c.text, fontFamily: f.b, fontSize: 17 },
  note: { minHeight: 16, color: c.text2, fontFamily: f.b, fontSize: 12, textAlign: 'center' },
});
