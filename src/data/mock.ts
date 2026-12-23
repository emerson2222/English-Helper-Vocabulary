import type { Voca } from './store';

export const mock = (): Voca[] => [
  {
    id: 'v1',
    en: 'Tea',
    fr: 'Le thé',
    rw: 'Icyayi; gikoreshwa mu gitondo cyangwa nimugoroba.',
    createdAt: Date.now() - 86400000 * 5,
    seenCount: 2,
    missedCount: 0,
    revealedCount: 0,
    lastSeenAt: Date.now() - 86400000 * 2
  },
  {
    id: 'v2',
    en: 'Coffee',
    fr: 'Le café',
    rw: 'Ikawa; urugero: "Un café, s’il vous plaît."',
    createdAt: Date.now() - 86400000 * 4,
    seenCount: 2,
    missedCount: 0,
    revealedCount: 0,
    lastSeenAt: Date.now() - 86400000 * 2
  },
  {
    id: 'v3',
    en: 'Water',
    fr: "L'eau",
    rw: "Amazi; ikoresha 'l'' imbere y'inyajwi.",
    createdAt: Date.now() - 86400000 * 3,
    seenCount: 1,
    missedCount: 0,
    revealedCount: 0,
    lastSeenAt: Date.now() - 86400000
  },
  {
    id: 'v4',
    en: 'Bread',
    fr: 'Le pain',
    rw: 'Umugati.',
    createdAt: Date.now() - 86400000 * 2,
    seenCount: 1,
    missedCount: 0,
    revealedCount: 0,
    lastSeenAt: Date.now() - 86400000
  },
  {
    id: 'v5',
    en: 'Apple',
    fr: 'La pomme',
    rw: 'Pome (urubuto).',
    createdAt: Date.now() - 86400000,
    seenCount: 0,
    missedCount: 0,
    revealedCount: 0,
    lastSeenAt: 0
  },
  {
    id: 'v6',
    en: 'I would like a tea',
    fr: 'Je voudrais un thé.',
    rw: 'Nakwifuza icyayi (uburyo bw’ikinyabupfura bwo gusaba).',
    createdAt: Date.now() - 3600000,
    seenCount: 0,
    missedCount: 0,
    revealedCount: 0,
    lastSeenAt: 0
  }
];
