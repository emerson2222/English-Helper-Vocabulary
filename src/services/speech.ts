import * as Speech from 'expo-speech';

// Recognition is a native module: present in the APK, absent in Expo Go.
let mod: any = null;
try { mod = require('expo-speech-recognition').ExpoSpeechRecognitionModule; } catch {}

export const canListen = () => !!mod?.isRecognitionAvailable();
export const speak = (text: string, rate = 0.92) => { Speech.stop(); Speech.speak(text, { language: 'fr-FR', rate }); };
let subs: { remove(): void }[] = [];
export function stopListening() { subs.forEach((s) => s.remove()); subs = []; mod?.abort(); }

export async function listen(onResult: (t: string[]) => void, onEnd: (note: string) => void) {
  stopListening();
  Speech.stop();
  if (!(await mod.requestPermissionsAsync()).granted) return onEnd('Mic blocked — switch to typing or tap SHOW.');
  let note = '';
  subs = [
    mod.addListener('result', (e: any) => e.isFinal && onResult(e.results.map((r: any) => r.transcript))),
    mod.addListener('error', (e: any) => { if (e.error !== 'aborted') note = 'Could not hear clearly. Try again.'; }),
    mod.addListener('end', () => onEnd(note)),
  ];
  mod.start({ lang: 'fr-FR', interimResults: false, maxAlternatives: 3 });
}
