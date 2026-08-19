export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export const lerp = (a, b, t) => a + (b - a) * t;

export const mapRange = (v, inMin, inMax, outMin, outMax, doClamp = true) => {
  const t = (v - inMin) / (inMax - inMin || 1);
  return lerp(outMin, outMax, doClamp ? clamp(t) : t);
};

export const smoothstep = (t) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};

/** Deterministic PRNG — same layout on every load, no hydration flicker. */
export const makeRandom = (seed = 1337) => {
  let s = seed >>> 0;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
};

/** Cheap smooth 1D noise — enough for organic drift, far cheaper than simplex. */
export const wave = (t, seed = 0) =>
  Math.sin(t + seed) * 0.6 + Math.sin(t * 1.7 + seed * 2.3) * 0.3 + Math.sin(t * 2.9 + seed * 4.1) * 0.1;

/** Fibonacci-sphere point — evenly distributed, no polar clustering. */
export const spherePoint = (i, total, radius = 1) => {
  const offset = 2 / total;
  const increment = Math.PI * (3 - Math.sqrt(5));
  const y = i * offset - 1 + offset / 2;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const phi = i * increment;
  return { x: Math.cos(phi) * r * radius, y: y * radius, z: Math.sin(phi) * r * radius };
};

/** Rotate a point around Y then X — the whole site's 3D illusion runs on this. */
export const rotateYX = (p, ry, rx) => {
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const x1 = p.x * cy - p.z * sy;
  const z1 = p.x * sy + p.z * cy;
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const y2 = p.y * cx - z1 * sx;
  const z2 = p.y * sx + z1 * cx;
  return { x: x1, y: y2, z: z2 };
};

/** Perspective projection to screen space. Returns null when behind the camera. */
export const project = (p, cx, cy, focal = 900, camZ = 1600) => {
  const dz = p.z + camZ;
  if (dz <= 1) return null;
  const s = focal / dz;
  return { x: cx + p.x * s, y: cy + p.y * s, scale: s, depth: dz };
};
