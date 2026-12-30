import { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { supabase, syncNow } from '../data/sync';
import { c, f } from '../theme';
import { Glyph, GlyphName } from './Glyph';
import { KeyboardSpace } from './KeyboardSpace';
import { Button } from './ui';

export function SyncSheet({ onClose }: { onClose: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const check = async () => setUser((await supabase?.auth.getSession())?.data.session?.user.email ?? null);
  useEffect(() => { check(); syncNow().then(setNote); }, []);
  const signIn = async () => {
    if (!supabase) return setNote('Sync is not configured.');
    setNote('Signing in...');
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password }).catch(() => ({ error: { message: 'No connection.' } }));
    setPassword('');
    setNote(error ? error.message : await syncNow());
    check();
  };
  // Local scope: signs out this phone only, not the website.
  const signOut = async () => { await supabase?.auth.signOut({ scope: 'local' }); setNote('Signed out. Words stay on this phone.'); check(); };
  const row = (icon: GlyphName, label: string, press: () => void, color = c.text) => (
    <Pressable onPress={press} style={s.row}><Glyph name={icon} color={color} /><Text style={[s.label, { color }]}>{label}</Text></Pressable>
  );
  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardSpace>
        <View style={s.backdrop}>
          <View style={s.sheet}>
            <View style={s.avatar}><Glyph name="user" size={40} color="#fff" /></View>
            <Text style={s.title}>VocaLoop</Text>
            <Text style={s.note}>{user ?? 'Learn • Practice • Speak'}</Text>
            {!user && (
              <>
                <TextInput style={s.input} placeholder="Email" placeholderTextColor={c.muted} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
                <TextInput style={s.input} placeholder="Password" placeholderTextColor={c.muted} secureTextEntry value={password} onChangeText={setPassword} />
                <Button title="Sign in" onPress={signIn} />
              </>
            )}
            {!!note && <Text style={s.note}>{note}</Text>}
            {user && row('replay', 'Sync now', () => { setNote('Syncing...'); syncNow().then(setNote); })}
            {row('help', 'Help', () => Alert.alert('Help', 'Add words with New Voca, then Practice. Sign in to sync and use AI.'))}
            {row('info', 'About', () => Alert.alert('VocaLoop', 'Your personal French vocabulary practice.'))}
            {user && row('logout', 'Logout', signOut, c.red)}
            <Button title="Cancel" variant="secondary" onPress={onClose} />
          </View>
        </View>
      </KeyboardSpace>
    </Modal>
  );
}
const s = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.65)' },
  sheet: { gap: 10, padding: 20, borderTopLeftRadius: 26, borderTopRightRadius: 26, backgroundColor: c.surface },
  avatar: { alignSelf: 'center', width: 72, height: 72, borderRadius: 36, backgroundColor: '#2F7FC4', alignItems: 'center', justifyContent: 'center' },
  title: { textAlign: 'center', fontFamily: f.k, fontSize: 20, color: c.text },
  note: { textAlign: 'center', fontFamily: f.b, fontSize: 13, color: c.text2 },
  input: { height: 50, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5, borderColor: c.border, backgroundColor: c.app, color: c.text, fontFamily: f.b, fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 8 },
  label: { fontFamily: f.x, fontSize: 16 },
});
