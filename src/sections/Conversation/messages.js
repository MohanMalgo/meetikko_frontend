/**
 * A first conversation, staged as an emotional progression rather than a
 * transcript. `x`/`y` are fractions of the viewport, `z` is metres into the
 * scene — the camera flies through them in order.
 */
export const MESSAGES = [
  { id: 1, side: 'a', stage: 'Hello', text: 'your playlist has a 3am problem', x: -0.2, y: -0.14, z: 0, tilt: 7 },
  { id: 2, side: 'b', stage: 'Humour', text: "that's not a problem, that's a genre", x: 0.2, y: 0.1, z: 900, tilt: -6 },
  { id: 3, side: 'a', stage: 'Interest', text: "ok. one song. driving out of a city at 4am. go.", x: -0.24, y: 0.08, z: 1800, tilt: 5 },
  { id: 4, side: 'b', stage: 'Hesitation', text: "i'd tell you, but you'd judge me", x: 0.22, y: -0.16, z: 2700, tilt: -8 },
  { id: 5, side: 'a', stage: 'Curiosity', text: 'i absolutely would. tell me anyway.', x: -0.16, y: 0.16, z: 3600, tilt: 6 },
  { id: 6, side: 'b', stage: 'Pause', text: 'typing', typing: true, x: 0.1, y: -0.06, z: 4500, tilt: -4 },
  { id: 7, side: 'b', stage: 'Connection', text: "fine. but you're driving.", x: 0, y: 0, z: 5400, tilt: 0, hero: true },
];

export const DEPTH_END = 5400;
