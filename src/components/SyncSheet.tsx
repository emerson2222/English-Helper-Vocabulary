import { useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, TextInput, View } from 'react-native';
import { supabase, syncNow } from '../data/sync';
import { c, f } from '../theme';
import { Button } from './ui';
import { KeyboardSpace } from './KeyboardSpace';

export function SyncSheet({ onClose }: { onClose: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [note, setNote] = useState('');
  useEffect(() => { syncNow().then(setNote); }, []);
  const signIn = async () => {
    if (!supabase) return;
    setNote('Signing in...');
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password }).catch(() => ({ error: { message: 'No connection.' } }));
    setPassword('');
    setNote(error ? error.message : await syncNow());
  };
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardSpace><View style={s.backdrop}>
        <View style={s.box}>
          <TextInput style={s.input} placeholder="Email" placeholderTextColor={c.muted} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
          <TextInput style={s.input} placeholder="Password" placeholderTextColor={c.muted} secureTextEntry value={password} onChangeText={setPassword} />
          <Text style={s.note}>{note}</Text>
          <Button title="Sign in and sync" onPress={signIn} />
          <Button title="Close" variant="secondary" onPress={onClose} />
        </View>
      </View></KeyboardSpace>
    </Modal>
  );
}
const s = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(0,0,0,0.7)' },
  box: { gap: 14, padding: 18, borderRadius: 24, backgroundColor: c.app, borderWidth: 2, borderColor: c.border },
  input: { height: 54, paddingHorizontal: 16, borderRadius: 16, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface, color: c.text, fontFamily: f.b, fontSize: 17 },
  note: { color: c.text2, fontFamily: f.b, fontSize: 13, textAlign: 'center' },
});
