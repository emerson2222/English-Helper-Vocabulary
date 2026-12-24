import { createAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';

const make = (source: number) => { try { return createAudioPlayer(source); } catch { return null; } };
const sounds = { correct: make(require('../../assets/correct.m4a')), incorrect: make(require('../../assets/wrong.m4a')) };

export function feedbackFx(outcome: 'correct' | 'incorrect') {
  const player = sounds[outcome];
  try { player?.seekTo(0); player?.play(); } catch {}
  (outcome === 'correct'
    ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    : Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
  ).catch(() => {});
}
