import { router } from 'expo-router';
import * as Speech from 'expo-speech';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Glyph } from '../src/components/Glyph';
import { KeyboardSpace } from '../src/components/KeyboardSpace';
import { Button, Icon, IconButton, Screen } from '../src/components/ui';
import { load } from '../src/data/store';
import { supabase } from '../src/data/sync';
import { buildQueue } from '../src/practice/logic';
import { canListen, listen, speak, stopListening } from '../src/services/speech';
import { c, f } from '../src/theme';

type Turn = { role: 'user' | 'assistant'; content: string; english?: string; correction?: string };
type Story = { title: string; sentences: { fr: string; en: string }[]; questions: { question: string; choices: string[]; answer: number }[] };

async function talk(body: object): Promise<any> {
  if (!supabase || !(await supabase.auth.getSession()).data.session) throw new Error('Sign in to use AI (long-press the title).');
  const words = buildQueue(await load(), [], 8).map((w) => w.fr);
  const { data, error } = await supabase.functions.invoke('vocaloop-talk', { body: { ...body, words }, timeout: 25000 });
  if (error || !data) throw new Error('AI is unavailable. Try again.');
  return data;
}

const Say = ({ text }: { text: string }) => (
  <View style={{ flexDirection: 'row', gap: 18 }}>
    <Pressable onPress={() => speak(text)} hitSlop={8}><Text style={s.link}>🔊 Listen</Text></Pressable>
    <Pressable onPress={() => speak(text, 0.55)} hitSlop={8}><Text style={s.link}>🐢 Slow</Text></Pressable>
  </View>
);
/** English stays hidden until tapped. */
function English({ text }: { text?: string }) {
  const [open, setOpen] = useState(false);
  return <Pressable onPress={() => setOpen(!open)} hitSlop={6}><Text style={open ? s.sub : s.link}>{open ? text : 'Show English'}</Text></Pressable>;
}

export default function Talk() {
  const [tab, setTab] = useState<'chat' | 'story'>('chat');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [story, setStory] = useState<Story | null>(null);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [text, setText] = useState('');
  const [easier, setEasier] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [round, setRound] = useState(0);
  const alive = useRef(true);
  const scroll = useRef<any>(null);
  useEffect(() => () => { alive.current = false; Speech.stop(); stopListening(); }, []);

  const request = async (body: object, done: (data: any) => void) => {
    if (busy) return;
    setBusy(true); setNote('Thinking...');
    try {
      const data = await talk(body);
      if (!alive.current) return;
      done(data); setNote('');
    } catch (e: any) { if (alive.current) setNote(e.message); }
    if (alive.current) setBusy(false);
  };
  const chat = (history: Turn[]) => request(
    { mode: 'chat', easier, messages: history.map(({ role, content }) => ({ role, content })) },
    (d) => {
      setTurns([...history, { role: 'assistant', content: String(d.reply ?? ''), english: String(d.english ?? ''), correction: String(d.correction ?? '') }]);
      setText('');
      speak(String(d.reply ?? ''));
    });
  // The typed answer stays in the box until the reply arrives, so a failed send loses nothing.
  const send = () => { if (text.trim()) chat([...turns, { role: 'user', content: text.trim() }]); };
  const tell = () => request({ mode: 'story', easier }, (d) => {
    if (!Array.isArray(d.sentences)) throw new Error('AI is unavailable. Try again.');
    Speech.stop(); setStory({ ...d, questions: Array.isArray(d.questions) ? d.questions : [] }); setPicked({}); setRound((n) => n + 1);
  });
  const mic = () => {
    setNote('Listening in French...');
    listen((tries) => setText(tries[0] ?? ''), setNote).catch(() => setNote('Could not hear clearly. Type instead.'));
  };
  const chip = (label: string, on: boolean, press: () => void) => (
    <Pressable onPress={press} style={[s.chip, on && { borderColor: c.cyan }]}><Text style={s.chipText}>{label}</Text></Pressable>
  );

  return (
    <Screen>
      <View style={s.header}>
        <IconButton icon="back" label="Back to home" onPress={() => router.back()} />
        <Text style={s.title}>Talk</Text>
        <Pressable onPress={() => router.push('/new')} hitSlop={10}><Text style={s.link}>+ Word</Text></Pressable>
      </View>
      <KeyboardSpace>
        <View style={s.row}>
          {chip('Chat', tab === 'chat', () => { Speech.stop(); setTab('chat'); })}
          {chip('Story', tab === 'story', () => { Speech.stop(); stopListening(); setTab('story'); })}
          {chip('Easier', easier, () => setEasier(!easier))}
        </View>
        <ScrollView ref={scroll} style={{ flex: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 10, paddingVertical: 12 }}
          onContentSizeChange={() => tab === 'chat' && scroll.current?.scrollToEnd()}>
          {tab === 'chat' && !turns.length && (
            <View style={{ alignItems: 'center', gap: 10, paddingVertical: 36 }}>
              <Glyph name="robot" size={110} />
              <Text style={s.title}>Chat & Learn</Text>
              <Text style={[s.sub, { textAlign: 'center' }]}>Talk with VocaLoop, get stories and learn French easily.</Text>
            </View>
          )}
          {tab === 'chat' ? turns.map((t, i) => t.role === 'user' ? (
            <Text key={i} selectable style={[s.bubble, s.mine, s.fr]}>{t.content}</Text>
          ) : (
            <View key={i} style={{ gap: 8 }}>
              {!!t.correction && <Text selectable style={s.fix}>✏️ {t.correction}</Text>}
              <View style={s.bubble}>
                <Text selectable style={s.fr}>{t.content}</Text>
                <Say text={t.content} />
                <English text={t.english} />
              </View>
            </View>
          )) : story && (
            <View key={round} style={{ gap: 10 }}>
              <Text style={s.title}>{story.title}</Text>
              {story.sentences.map((x, i) => (
                <View key={i} style={s.bubble}>
                  <Text selectable style={s.fr}>{x.fr}</Text>
                  <Say text={x.fr} />
                  <English text={x.en} />
                </View>
              ))}
              <Button title="Listen to all" variant="secondary" onPress={() => speak(story.sentences.map((x) => x.fr).join(' '))} />
              {story.questions.map((q, i) => (
                <View key={i} style={{ gap: 8 }}>
                  <Text style={s.fr}>{q.question}</Text>
                  {q.choices?.map((choice, n) => (
                    <Pressable key={n} onPress={() => setPicked({ ...picked, [i]: n })} style={[s.chip, picked[i] === n && { borderColor: n === q.answer ? c.green : c.red }]}>
                      <Text style={s.chipText}>{choice}{picked[i] === n ? (n === q.answer ? '  ✓' : '  ✗') : ''}</Text>
                    </Pressable>
                  ))}
                </View>
              ))}
            </View>
          )}
        </ScrollView>
        <Text style={s.note}>{note}</Text>
        {tab === 'story' ? <Button title={story ? 'New story' : 'Tell me a story'} onPress={tell} />
          : !turns.length ? <Button title="Start Chat" onPress={() => chat([])} />
          : (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput style={s.input} value={text} onChangeText={setText} onSubmitEditing={send} placeholder="Answer in French..." placeholderTextColor={c.muted} />
              {canListen() && <Pressable accessibilityLabel="Speak your answer" onPress={mic} style={s.round}><Icon name="micFill" color={c.app} size={20} /></Pressable>}
              <Pressable accessibilityLabel="Send" onPress={send} style={s.round}><Text style={s.fr}>➤</Text></Pressable>
            </View>
          )}
      </KeyboardSpace>
    </Screen>
  );
}
const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  title: { fontFamily: f.k, fontSize: 21, color: c.text, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface },
  chipText: { fontFamily: f.x, fontSize: 14, color: c.text },
  bubble: { gap: 8, padding: 14, borderRadius: 18, borderWidth: 2, borderColor: c.border, backgroundColor: c.card },
  mine: { alignSelf: 'flex-end', backgroundColor: c.surface, overflow: 'hidden' },
  fr: { fontFamily: f.x, fontSize: 17, lineHeight: 24, color: c.text },
  sub: { fontFamily: f.b, fontSize: 14, color: c.text2 },
  link: { fontFamily: f.x, fontSize: 13, color: c.cyan },
  fix: { fontFamily: f.b, fontSize: 14, color: '#FFC800' },
  note: { minHeight: 18, fontFamily: f.b, fontSize: 12, color: c.text2, textAlign: 'center' },
  input: { flex: 1, height: 50, paddingHorizontal: 14, borderRadius: 16, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface, color: c.text, fontFamily: f.b, fontSize: 16 },
  round: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', backgroundColor: c.cyan },
});
