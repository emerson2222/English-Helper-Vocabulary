import * as Speech from 'expo-speech';
import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { getMeta, setMeta } from '../data/db';
import { suggest } from '../services/ai';
import { c, f } from '../theme';

const say = (text: string) => { Speech.stop(); Speech.speak(text, { language: 'en-US', rate: 0.95 }); };

export function ExplainPanel({ french, english, onClose }: { french: string; english: string; onClose: () => void }) {
  const [text, setText] = useState('');
  const [status, setStatus] = useState(french.trim() ? 'Thinking...' : 'Type a French word first.');
  const [muted, setMuted] = useState(getMeta('muted') === '1');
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
      <Pressable style={s.backdrop} onPress={onClose}>
        <Pressable style={s.panel}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={s.word}>{french}</Text>
            <Pressable accessibilityLabel={muted ? 'Unmute' : 'Mute'} onPress={toggle} style={s.round}><Text>{muted ? '🔇' : '🔊'}</Text></Pressable>
            <Pressable accessibilityLabel="Close" onPress={onClose} style={s.round}><Text style={s.body}>✕</Text></Pressable>
          </View>
          <Text style={s.body}>{text || status}</Text>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
const s = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(0,0,0,0.55)' },
  panel: { gap: 12, padding: 18, borderRadius: 26, borderWidth: 1.5, borderColor: 'rgba(41,190,255,0.45)', backgroundColor: 'rgba(26,44,52,0.95)', boxShadow: '0px 0px 28px rgba(41,190,255,0.35)' },
  word: { flex: 1, fontFamily: f.k, fontSize: 20, color: c.text },
  round: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: c.card },
  body: { fontFamily: f.b, fontSize: 15, lineHeight: 22, color: c.text },
});
