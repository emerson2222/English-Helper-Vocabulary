import { useEffect, useMemo, useRef, useState } from 'react';
import { load, record, Outcome, Stats } from '../data/store';
import { canListen, listen, speak, stopListening } from '../services/speech';
import { feedbackFx } from '../services/fx';
import { buildQueue, judge, Verdict } from './logic';

export function usePractice() {
  const [queue, setQueue] = useState<Stats[]>([]);
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<'speak' | 'type' | 'listen'>('speak');
  const [result, setResult] = useState<Verdict | 'revealed' | null>(null);
  const [library, setLibrary] = useState<Stats[]>([]);
  const [given, setGiven] = useState('');
  const [answer, setAnswer] = useState('');
  const [listening, setListening] = useState(false);
  const [note, setNote] = useState('');
  const done = useRef(false);
  const [jolt, setJolt] = useState(false);
  const item = queue[index];
  const supported = canListen();

  const start = (previous: string[] = []) => load().then((l) => {
    done.current = false;
    setLibrary(l);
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

  const finish = (outcome: Verdict | 'revealed', quiet = false) => {
    if (!item || done.current) return;
    done.current = true;
    stopListening();
    setListening(false);
    setNote('');
    setResult(outcome);
    record(item.id, outcome === 'almost' ? 'revealed' : outcome);
    if (outcome !== 'revealed') // Every answer that is not correct shakes and vibrates, in all modes.
    setJolt(!quiet && outcome !== 'correct');
    if (!quiet) feedbackFx(outcome);
  };
  const grade = (tries: string[]) => {
    const all = tries.map((t) => judge(t, item.fr));
    setGiven(tries[0] ?? '');
    finish(all.includes('correct') ? 'correct' : all.includes('almost') ? 'almost' : 'incorrect');
  };

  const choices = useMemo(() => {
    if (!item) return [];
    const others = [...new Set(library.map((w) => w.en))].filter((en) => en !== item.en).sort(() => Math.random() - 0.5).slice(0, 2);
    return [item.en, ...others].sort(() => Math.random() - 0.5);
  }, [item, index]);
  useEffect(() => { if (mode === 'listen' && item) speak(item.fr); }, [mode, item, index]);

  return {
    item, index, total: queue.length, mode, result, answer, setAnswer, listening, supported,
    note: note || (supported || result ? '' : 'Speech recognition unavailable — switch mode or tap SHOW.'),
    complete: queue.length > 0 && index >= queue.length,
    restart: () => start(queue.map((w) => w.id)),
    toggleMode: () => { stopListening(); setListening(false); setNote(''); setMode((m) => (m === 'speak' ? 'type' : m === 'type' ? 'listen' : 'speak')); },
    given, choices, jolt,
    setMode: (m: 'speak' | 'type' | 'listen') => { stopListening(); setListening(false); setNote(''); setMode(m); },
    peek: () => { if (item) finish('revealed', true); },
    choose: (en: string) => { setGiven(en); finish(en === item?.en ? 'correct' : 'incorrect'); },
    slow: () => item && speak(item.fr, 0.5),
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
