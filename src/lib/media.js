/**
 * Photography is served from the Unsplash CDN with explicit sizing so we ship no
 * binaries and never over-download. Every consumer paints a gradient behind the
 * image, so a slow or failed load still reads as an intentional frame.
 */
const CDN = 'https://images.unsplash.com/photo-';

export const photo = (id, w = 900, q = 72) =>
  `${CDN}${id}?auto=format&fit=crop&w=${w}&q=${q}`;

/** srcSet for art-directed frames — 1x/2x without hand-writing the URLs. */
export const photoSet = (id, w = 900) =>
  `${photo(id, w)} 1x, ${photo(id, w * 2, 62)} 2x`;

export const PORTRAITS = {
  aria: '1503342217505-b0a15ec3261c',
  neel: '1507003211169-0a1dd7228f2d',
  maya: '1494790108377-be9c29b29330',
  dev: '1500648767791-00dcc994a43e',
  kavya: '1524504388940-b1c1722653e1',
  isha: '1534528741775-53994a69daeb',
  tara: '1517841905240-472988babdf9',
};

export const SCENES = {
  couple1: '1516589178581-6cd7833ae3b2',
  couple2: '1522075469751-3a6694fb2f61',
  couple3: '1492562080023-ab3db95bfbce',
  couple4: '1529333166437-7750a6dd5a70',
  light: '1518495973542-4542c06a5843',
  dusk: '1541101767792-f9b2b1c4f127',
  road: '1470071459604-3b5ec3a7fe05',
  city: '1495954484750-af469f2f9be5',
};
