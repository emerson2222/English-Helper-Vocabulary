import { useEffect, useRef, useState } from 'react';
import { load, record, Outcome, Stats } from '../data/store';
import { canListen, listen, speak, stopListening } from '../services/speech';
import { feedbackFx } from '../services/fx';
import { buildQueue, isMatch } from './logic';

export function usePractice() {
  const [queue, setQueue] = useState<Stats[]>([]);
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<'speak' | 'type'>('speak');
  const [result, setResult] = useState<Outcome | null>(null);
  const [answer, setAnswer] = useState('');
  const [listening, setListening] = useState(false);
  const [note, setNote] = useState('');
  const done = useRef(false);
  const item = queue[index];
  const supported = canListen();

  const start = (previous: string[] = []) => load().then((l) => {
    done.current = false;
    setQueue(buildQueue(l, previous));
    setIndex(0);
    setResult(null);
    setAnswer('');
    setNote('');
  });

  useEffect(() => {
    start();
    return () => { stopListening(); };
  }, []);

  const finish = (outcome: Outcome) => {
    if (!item || done.current) return;
    done.current = true;
    stopListening();
    setListening(false);
    setNote('');
    setResult(outcome);
    record(item.id, outcome);
    if (outcome !== 'revealed') feedbackFx(outcome);
  };
  const grade = (tries: string[]) => finish(tries.some((t) => isMatch(t, item.fr)) ? 'correct' : 'incorrect');

  return {
    item, index, total: queue.length, mode, result, answer, setAnswer, listening, supported,
    note: note || (supported || result ? '' : 'Speech recognition unavailable — switch mode or tap SHOW.'),
    complete: queue.length > 0 && index >= queue.length,
    restart: () => start(queue.map((w) => w.id)),
    toggleMode: () => { stopListening(); setListening(false); setNote(''); setMode((m) => (m === 'speak' ? 'type' : 'speak')); },
    mic: () => {
      if (listening) { stopListening(); setListening(false); return; }
      setListening(true);
      setNote('Listening in French...');
      listen(grade, (n) => { setListening(false); setNote(n); }).catch(() => { setListening(false); setNote('Could not hear clearly. Try again.'); });
    },
    check: () => (answer.trim() ? grade([answer]) : setNote('Type a French translation first.')),
    reveal: () => { if (item) { finish('revealed'); speak(item.fr); } },
    replay: () => item && speak(item.fr),
    next: () => { done.current = false; setResult(null); setAnswer(''); setNote(''); setIndex((i) => i + 1); },
  };
}
export type Practice = ReturnType<typeof usePractice>;
