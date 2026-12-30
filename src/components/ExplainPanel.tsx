import * as Speech from 'expo-speech';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { getMeta, setMeta } from '../data/db';
import { ask, Message, suggest } from '../services/ai';
import { c, f } from '../theme';

const say = (text: string) => { Speech.stop(); Speech.speak(text, { language: 'en-US', rate: 0.95 }); };

export function ExplainPanel({ french, english, onClose }: { french: string; english: string; onClose: () => void }) {
  const [text, setText] = useState('');
  const [status, setStatus] = useState(french.trim() ? 'Thinking...' : 'Type a French word first.');
  const [muted, setMuted] = useState(getMeta('muted') === '1');
  const [chat, setChat] = useState<Message[]>([]);
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const scroll = useRef<any>(null);
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; }, []);
  const send = async () => {
    const content = question.trim();
    if (!content || busy || !french.trim()) return;
    const history: Message[] = [...chat, { role: 'user', content }];
    setChat(history); setQuestion(''); setProblem(''); setBusy(true); Speech.stop();
    try {
      const reply = await ask(french, english, history);
      if (!alive.current) return;
      setChat([...history, { role: 'assistant', content: reply }]);
      if (!mutedRef.current) say(reply);
    } catch (e: any) {
      if (!alive.current) return;
      // Put the question back so it can be sent again.
      setChat(chat); setQuestion(content); setProblem(e.message);
    }
    setBusy(false);
  };
  const mutedRef = useRef(muted);

  useEffect(() => {
    let open = true;
    if (french.trim()) suggest(french, english)
      .then((r) => { if (!open) return; setText(r.explanation); setStatus(''); if (!mutedRef.current) say(r.explanation); })
      .catch((e) => { if (open) setStatus(e.message); });
    return () => { open = false; Speech.stop(); };
  }, []);

  const toggle = () => {
    mutedRef.current = !muted;
    setMuted(!muted);
    setMeta('muted', muted ? '0' : '1');
    if (!muted) Speech.stop(); else if (text) say(text);
  };

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <Pressable style={s.backdrop} onPress={onClose}>
        <Pressable style={s.panel}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={s.word}>{french}</Text>
            <Pressable accessibilityLabel={muted ? 'Unmute' : 'Mute'} onPress={toggle} style={s.round}><Text>{muted ? '🔇' : '🔊'}</Text></Pressable>
            <Pressable accessibilityLabel="Close" onPress={onClose} style={s.round}><Text style={s.body}>✕</Text></Pressable>
          </View>
          <ScrollView ref={scroll} style={{ flexShrink: 1 }} contentContainerStyle={{ gap: 10 }} keyboardShouldPersistTaps="handled" onContentSizeChange={() => chat.length && scroll.current?.scrollToEnd()}>
            <Text style={s.body}>{text || status}</Text>
            {chat.map((m, i) => <Text key={i} selectable style={[s.body, m.role === 'user' && s.mine]}>{m.content}</Text>)}
            {(busy || !!problem) && <Text style={[s.body, { color: c.text2 }]}>{busy ? 'Thinking...' : problem}</Text>}
          </ScrollView>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput style={s.input} value={question} onChangeText={setQuestion} onSubmitEditing={send} placeholder="Ask about this word..." placeholderTextColor={c.muted} />
            <Pressable accessibilityLabel="Send" onPress={send} style={[s.round, { width: 46, height: 46, borderRadius: 23, backgroundColor: c.cyan }]}><Text style={s.body}>➤</Text></Pressable>
          </View>
        </Pressable>
      </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const s = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(0,0,0,0.55)' },
  panel: { maxHeight: '90%', gap: 12, padding: 18, borderRadius: 26, borderWidth: 1.5, borderColor: 'rgba(41,190,255,0.45)', backgroundColor: 'rgba(26,44,52,0.95)', boxShadow: '0px 0px 28px rgba(41,190,255,0.35)' },
  word: { flex: 1, fontFamily: f.k, fontSize: 20, color: c.text },
  round: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: c.card },
  mine: { alignSelf: 'flex-end', backgroundColor: c.card, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, overflow: 'hidden' },
  input: { flex: 1, height: 46, paddingHorizontal: 14, borderRadius: 14, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface, color: c.text, fontFamily: f.b, fontSize: 15 },
  body: { fontFamily: f.b, fontSize: 15, lineHeight: 22, color: c.text },
});
