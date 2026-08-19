/**
 * Each trait is a set of surface harmonics rather than a picture. The sculpture
 * interpolates between these coefficient sets, so a personality visibly deforms
 * into another one instead of cross-fading between two static shapes.
 */
export const TRAITS = [
  {
    id: 'curious',
    label: 'Curious',
    line: 'Asks the second question, then the third.',
    shape: { a1: 0.18, f1: 3, a2: 0.1, f2: 7, a3: 0.06, f3: 2, twist: 1.2, elong: 1, rings: 1, colorT: 0.12, spin: 0.14 },
  },
  {
    id: 'creative',
    label: 'Creative',
    line: 'Rearranges the world until it rhymes.',
    shape: { a1: 0.3, f1: 5, a2: 0.17, f2: 11, a3: 0.1, f3: 3, twist: 2.5, elong: 0.92, rings: 1, colorT: 0.46, spin: 0.2 },
  },
  {
    id: 'adventurous',
    label: 'Adventurous',
    line: 'Books the flight before checking the weather.',
    shape: { a1: 0.24, f1: 2, a2: 0.27, f2: 6, a3: 0.14, f3: 4, twist: -1.9, elong: 1.2, rings: 1, colorT: 0.78, spin: 0.26 },
  },
  {
    id: 'grounded',
    label: 'Grounded',
    line: 'Calm is not the absence of feeling.',
    shape: { a1: 0.07, f1: 4, a2: 0.05, f2: 8, a3: 0.03, f3: 2, twist: 0.35, elong: 0.86, rings: 1, colorT: 0.3, spin: 0.08 },
  },
  {
    id: 'romantic',
    label: 'Romantic',
    line: 'Keeps the ticket stub. Every time.',
    shape: { a1: 0.27, f1: 3, a2: 0.13, f2: 5, a3: 0.12, f3: 3, twist: 1.05, elong: 1.06, rings: 1, colorT: 1, spin: 0.16 },
  },
];
