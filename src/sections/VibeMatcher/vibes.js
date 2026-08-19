import { PORTRAITS } from '@/lib/media';

/**
 * The simulator's data. Each vibe resolves to one person; the interest you pick
 * either sits inside their world or outside it, which is what moves the number.
 */
export const VIBES = [
  {
    id: 'romantic',
    label: 'Romantic',
    note: 'Slow evenings, long letters',
    match: {
      name: 'Aria',
      age: 24,
      city: 'Chennai',
      speaks: 'Tamil · English',
      base: 94,
      quote: 'Looking for the kind of conversation that makes 1am feel early.',
      tags: ['Indie music', 'Stargazing', 'Coffee', 'Poetry'],
      portrait: PORTRAITS.aria,
    },
  },
  {
    id: 'adventurous',
    label: 'Adventurous',
    note: 'Bags packed, map unread',
    match: {
      name: 'Kavya',
      age: 26,
      city: 'Bengaluru',
      speaks: 'Kannada · English',
      base: 92,
      quote: 'Already planning the next weekend I have no business taking off.',
      tags: ['Road trips', 'Bouldering', 'Photography', 'Street food'],
      portrait: PORTRAITS.kavya,
    },
  },
  {
    id: 'deep',
    label: 'Deep talk',
    note: 'The third question, not the first',
    match: {
      name: 'Neel',
      age: 28,
      city: 'Pune',
      speaks: 'Marathi · Hindi',
      base: 95,
      quote: 'I will absolutely ruin a light conversation. Fair warning.',
      tags: ['Poetry', 'Philosophy', 'Late drives', 'Vinyl'],
      portrait: PORTRAITS.neel,
    },
  },
  {
    id: 'playful',
    label: 'Casual & fun',
    note: 'Memes first, feelings later',
    match: {
      name: 'Isha',
      age: 23,
      city: 'Hyderabad',
      speaks: 'Telugu · English',
      base: 90,
      quote: 'If you can beat me at anything, I need to know immediately.',
      tags: ['Gaming', 'Stand-up', 'Street food', 'Film'],
      portrait: PORTRAITS.isha,
    },
  },
];

export const PASSIONS = [
  'Indie music',
  'Stargazing',
  'Coffee',
  'Road trips',
  'Poetry',
  'Film',
  'Bouldering',
  'Gaming',
  'Photography',
  'Street food',
  'Late drives',
  'Vinyl',
];

/** Shared passion lifts the score, an unshared one costs a little. */
export function resonance(vibe, passion) {
  const shared = vibe.match.tags.includes(passion);
  const drift = passion.length % 3; // stable per passion, so it never jitters
  const value = vibe.match.base + (shared ? 4 : -6) + drift;
  return Math.max(68, Math.min(99, value));
}
