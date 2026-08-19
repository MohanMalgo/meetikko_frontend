import { SCENES } from '@/lib/media';

/**
 * Four couples, each treated as a film frame. The photograph is duotoned into
 * the section palette so the images belong to the same world as the canvases
 * rather than reading as stock photography dropped into a dark page.
 */
export const STORIES = [
  {
    id: 'rhea-arjun',
    num: '01',
    names: 'Rhea & Arjun',
    duration: 'Together 2 years',
    title: 'The film score',
    fragment:
      'We matched over the same obsession with 90s Tamil film scores. Three days of voice notes before either of us switched the camera on.',
    meta: 'Chennai · matched on Music',
    image: SCENES.couple1,
    alt: 'A couple sitting close together in warm evening light',
    theme: { a: '#b9793f', b: '#2a1a12', light: 'rgba(255,165,147,0.85)' },
  },
  {
    id: 'meera-sam',
    num: '02',
    names: 'Meera & Sam',
    duration: 'Together 14 months',
    title: 'The call before the coffee',
    fragment:
      'The video call happened weeks before the first coffee. By the time we actually met, there was nothing left to be nervous about.',
    meta: 'Ghent · matched on Late-night drives',
    image: SCENES.couple2,
    alt: 'Two people laughing together outdoors on an overcast day',
    theme: { a: '#4a5a6e', b: '#0f151f', light: 'rgba(178,141,255,0.8)' },
  },
  {
    id: 'tara-dev',
    num: '03',
    names: 'Tara & Dev',
    duration: 'Engaged last spring',
    title: 'Neither of us was looking',
    fragment:
      'We were both very clear we did not want anything serious. We were both wrong about that inside a week.',
    meta: 'Pune · matched on Books',
    image: SCENES.couple3,
    alt: 'A couple silhouetted against a bright sky at dusk',
    theme: { a: '#3a2f7a', b: '#08070f', light: 'rgba(224,85,155,0.75)' },
  },
  {
    id: 'nila-kabir',
    num: '04',
    names: 'Nila & Kabir',
    duration: 'Together 8 months',
    title: 'We skipped the small talk',
    fragment:
      'The first message was about losing a parent. Not a normal opener. It turned out to be exactly the right one.',
    meta: 'Kochi · matched on Deep talk',
    image: SCENES.couple4,
    alt: 'Two people walking together on a quiet street at night',
    theme: { a: '#c76b7a', b: '#1a1224', light: 'rgba(243,201,214,0.8)' },
  },
];
