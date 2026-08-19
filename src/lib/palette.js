/** Canvas-side mirror of the CSS custom properties. */
export const RGB = {
  ivory: [245, 242, 236],
  ink: [232, 228, 220],
  violet: [139, 108, 255],
  violetSoft: [178, 141, 255],
  coral: [255, 122, 107],
  coralSoft: [255, 165, 147],
  magenta: [224, 85, 155],
  abyss: [43, 62, 168],
  lavender: [201, 194, 232],
  pinkMist: [243, 201, 214],
  steel: [125, 130, 145],
};

export const withAlpha = ([r, g, b], a) => `rgba(${r},${g},${b},${a})`;

export const mixRGB = (a, b, t) => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
];
