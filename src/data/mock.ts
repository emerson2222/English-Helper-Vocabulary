import type { Voca } from './store';

export const mock = (): Voca[] => [
  {
    id: 'v1',
    en: 'Tea',
    fr: 'Le thé',
    rw: 'Icyayi; gikoreshwa mu gitondo cyangwa nimugoroba.',
    createdAt: Date.now() - 86400000 * 5,
  },
  {
    id: 'v2',
    en: 'Coffee',
    fr: 'Le café',
    rw: 'Ikawa; urugero: "Un café, s’il vous plaît."',
    createdAt: Date.now() - 86400000 * 4,
  },
  {
    id: 'v3',
    en: 'Water',
    fr: "L'eau",
    rw: "Amazi; ikoresha 'l'' imbere y'inyajwi.",
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'v4',
    en: 'Bread',
    fr: 'Le pain',
    rw: 'Umugati.',
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'v5',
    en: 'Apple',
    fr: 'La pomme',
    rw: 'Pome (urubuto).',
    createdAt: Date.now() - 86400000,
  },
  {
    id: 'v6',
    en: 'I would like a tea',
    fr: 'Je voudrais un thé.',
    rw: 'Nakwifuza icyayi (uburyo bw’ikinyabupfura bwo gusaba).',
    createdAt: Date.now() - 3600000,
  }
];
