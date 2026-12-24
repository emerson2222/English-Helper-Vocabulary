import { createAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Vibration } from 'react-native';

const make = (source: number) => { try { return createAudioPlayer(source); } catch { return null; } };
const sounds = { correct: make(require('../../assets/correct.m4a')), incorrect: make(require('../../assets/wrong.m4a')) };

export function feedbackFx(outcome: 'correct' | 'almost' | 'incorrect' | 'revealed') {
  // SHOW vibrates without the error sound, so the French pronunciation stays clear.
  if (outcome !== 'revealed') {
    const player = sounds[outcome === 'correct' ? 'correct' : 'incorrect'];
    try { player?.seekTo(0); player?.play(); } catch {}
  }
  // Plain vibration for mistakes: some low-end phones ignore haptic effects.
  if (outcome !== 'correct') Vibration.vibrate(300);
  else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}
