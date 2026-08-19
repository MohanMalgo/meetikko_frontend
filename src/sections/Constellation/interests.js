/**
 * Interest graph. `weight` drives node size, `warm` splits the palette so the
 * cloud never reads as one flat colour, and `links` are hand-authored affinities
 * so the constellation shows real relationships instead of distance-based noise.
 */
export const INTERESTS = [
  { id: 'music', label: 'Music', count: 1248, weight: 1, warm: false, links: ['gigs', 'vinyl', 'dancing'] },
  { id: 'travel', label: 'Travel', count: 1507, weight: 1, warm: true, links: ['hiking', 'photography', 'surf'] },
  { id: 'cinema', label: 'Cinema', count: 934, weight: 0.9, warm: false, links: ['poetry', 'music'] },
  { id: 'coffee', label: 'Coffee', count: 1092, weight: 0.92, warm: true, links: ['books', 'slow'] },
  { id: 'books', label: 'Books', count: 811, weight: 0.85, warm: false, links: ['poetry', 'secondhand'] },
  { id: 'hiking', label: 'Hiking', count: 493, weight: 0.72, warm: false, links: ['running', 'astronomy'] },
  { id: 'gaming', label: 'Gaming', count: 726, weight: 0.8, warm: true, links: ['boardgames', 'cinema'] },
  { id: 'art', label: 'Art', count: 703, weight: 0.8, warm: true, links: ['photography', 'poetry'] },
  { id: 'cooking', label: 'Cooking', count: 588, weight: 0.76, warm: true, links: ['coffee', 'markets'] },
  { id: 'running', label: 'Running', count: 442, weight: 0.68, warm: false, links: ['slow'] },
  { id: 'photography', label: 'Photography', count: 655, weight: 0.78, warm: false, links: ['cinema', 'rain'] },
  { id: 'gigs', label: 'Live gigs', count: 534, weight: 0.74, warm: true, links: ['dancing'] },
  { id: 'vinyl', label: 'Vinyl', count: 219, weight: 0.58, warm: false, links: ['secondhand'] },
  { id: 'poetry', label: 'Poetry', count: 187, weight: 0.55, warm: true, links: ['rain'] },
  { id: 'surf', label: 'Surf', count: 231, weight: 0.6, warm: false, links: ['travel'] },
  { id: 'astronomy', label: 'Astronomy', count: 164, weight: 0.54, warm: false, links: ['latenight'] },
  { id: 'dancing', label: 'Dancing', count: 612, weight: 0.76, warm: true, links: ['latenight'] },
  { id: 'slow', label: 'Slow mornings', count: 349, weight: 0.64, warm: true, links: ['coffee', 'rain'] },
  { id: 'secondhand', label: 'Second-hand shops', count: 143, weight: 0.5, warm: false, links: ['art'] },
  { id: 'rain', label: 'Rain', count: 401, weight: 0.66, warm: false, links: ['latenight'] },
  { id: 'latenight', label: 'Late-night drives', count: 767, weight: 0.84, warm: true, links: ['music', 'cinema'] },
  { id: 'boardgames', label: 'Board games', count: 288, weight: 0.62, warm: false, links: ['cooking'] },
  { id: 'dogs', label: 'Dogs', count: 878, weight: 0.86, warm: true, links: ['hiking', 'slow'] },
  { id: 'markets', label: 'Street markets', count: 372, weight: 0.65, warm: true, links: ['travel', 'art'] },
];

export const formatCount = (n) => n.toLocaleString('en-US');
