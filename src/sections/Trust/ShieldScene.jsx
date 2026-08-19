import { useMemo } from 'react';
import { useCanvas2D } from '@/hooks/useCanvas2D';
import { pointer } from '@/lib/pointer';
import { clamp, lerp, mapRange, smoothstep, wave, makeRandom } from '@/lib/math';
import { RGB, withAlpha } from '@/lib/palette';

/** Faceted shield silhouette in normalised space. */
const SHIELD = [
  [-0.72, -0.86],
  [0, -1.02],
  [0.72, -0.86],
  [0.78, 0.08],
  [0.42, 0.76],
  [0, 1.06],
  [-0.42, 0.76],
  [-0.78, 0.08],
];

const inside = (x, y) => {
  let hit = false;
  for (let i = 0, j = SHIELD.length - 1; i < SHIELD.length; j = i, i += 1) {
    const [xi, yi] = SHIELD[i];
    const [xj, yj] = SHIELD[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};

/** Walk the perimeter and return the point at normalised distance `u`. */
function perimeterPoint(u) {
  const segs = SHIELD.length;
  const f = u * segs;
  const i = Math.floor(f) % segs;
  const t = f - Math.floor(f);
  const [ax, ay] = SHIELD[i];
  const [bx, by] = SHIELD[(i + 1) % segs];
  return { x: lerp(ax, bx, t), y: lerp(ay, by, t) };
}

function buildParticles(count) {
  const rnd = makeRandom(5150);
  const out = [];
  let guard = 0;
  while (out.length < count && guard < count * 40) {
    guard += 1;
    const onEdge = out.length % 3 === 0;
    let target;
    if (onEdge) {
      target = perimeterPoint(rnd());
    } else {
      const x = (rnd() - 0.5) * 1.7;
      const y = (rnd() - 0.5) * 2.2;
      if (!inside(x, y)) continue;
      target = { x, y };
    }
    const a = rnd() * Math.PI * 2;
    const d = 1.9 + rnd() * 1.8;
    out.push({
      tx: target.x,
      ty: target.y,
      ox: Math.cos(a) * d,
      oy: Math.sin(a) * d * 0.8,
      delay: rnd() * 0.4,
      seed: rnd() * 100,
      size: onEdge ? 1.3 + rnd() * 0.9 : 0.6 + rnd() * 1.1,
      edge: onEdge,
    });
  }
  return out;
}

function buildIntruders(count) {
  const rnd = makeRandom(8827);
  return Array.from({ length: count }, (_, i) => ({
    a: rnd() * Math.PI * 2,
    phase: i / count + rnd() * 0.05,
    speed: 0.1 + rnd() * 0.08,
    size: 1 + rnd() * 1.4,
    seed: rnd() * 100,
  }));
}

/**
 * The shield builds itself out of the same particles the rest of the site uses —
 * people, not pixels. Unverified points approach, meet the boundary and are
 * turned away; the ones that pass the scan stay and become structure.
 */
export function ShieldScene({ progressRef, reduced = false, isMobile = false }) {
  const parts = useMemo(() => buildParticles(isMobile ? 130 : 240), [isMobile]);
  const intruders = useMemo(() => buildIntruders(isMobile ? 8 : 14), [isMobile]);

  const canvasRef = useCanvas2D(
    (ctx, env) => {
      const { w, h, t } = env;
      const p = clamp(progressRef?.current ?? 0);
      const cx = w / 2 + pointer.sx * 10;
      const cy = h / 2 + pointer.sy * 8;
      const unit = Math.min(w, h) * (isMobile ? 0.3 : 0.31);

      const assemble = smoothstep(mapRange(p, 0.04, 0.5, 0, 1));
      const scanned = smoothstep(mapRange(p, 0.42, 0.76, 0, 1));
      const trusted = smoothstep(mapRange(p, 0.7, 0.98, 0, 1));

      const toScreen = (x, y) => ({ x: cx + x * unit, y: cy + y * unit });

      /* ── glass body ────────────────────────────────── */
      if (assemble > 0.2) {
        const a = smoothstep(mapRange(assemble, 0.2, 1, 0, 1));
        ctx.save();
        ctx.beginPath();
        SHIELD.forEach(([x, y], i) => {
          const s = toScreen(x, y);
          if (i === 0) ctx.moveTo(s.x, s.y);
          else ctx.lineTo(s.x, s.y);
        });
        ctx.closePath();
        ctx.clip();

        const g = ctx.createLinearGradient(cx - unit, cy - unit, cx + unit, cy + unit);
        g.addColorStop(0, `rgba(201,194,232,${0.055 * a})`);
        g.addColorStop(0.45, `rgba(255,255,255,${0.02 * a})`);
        g.addColorStop(1, `rgba(139,108,255,${0.05 * a + trusted * 0.03})`);
        ctx.fillStyle = g;
        ctx.fillRect(cx - unit * 1.2, cy - unit * 1.3, unit * 2.4, unit * 2.6);

        // Facet seams from the centroid — the "cut glass" read.
        ctx.strokeStyle = withAlpha(RGB.lavender, 0.09 * a);
        ctx.lineWidth = 1;
        SHIELD.forEach(([x, y]) => {
          const s = toScreen(x, y);
          ctx.beginPath();
          ctx.moveTo(cx, cy - unit * 0.05);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();
        });

        // Identity scan sweeping down the glass.
        const scanProg = clamp(mapRange(p, 0.4, 0.78, 0, 1));
        if (scanProg > 0 && scanProg < 1) {
          const y = cy - unit * 1.1 + scanProg * unit * 2.2;
          const sg = ctx.createLinearGradient(0, y - 60, 0, y + 60);
          sg.addColorStop(0, 'rgba(178,141,255,0)');
          sg.addColorStop(0.5, 'rgba(178,141,255,0.2)');
          sg.addColorStop(1, 'rgba(178,141,255,0)');
          ctx.fillStyle = sg;
          ctx.fillRect(cx - unit * 1.2, y - 60, unit * 2.4, 120);
          ctx.strokeStyle = withAlpha(RGB.violetSoft, 0.55);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx - unit * 1.2, y);
          ctx.lineTo(cx + unit * 1.2, y);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.globalCompositeOperation = 'lighter';

      /* ── particles finding their place ─────────────── */
      const scanY = -1.1 + clamp(mapRange(p, 0.4, 0.78, 0, 1)) * 2.2;
      parts.forEach((q) => {
        const local = smoothstep(clamp((assemble - q.delay) / (1 - q.delay || 1)));
        const drift = wave(t * 0.3, q.seed) * 0.03;
        const x = lerp(q.ox, q.tx + drift, local);
        const y = lerp(q.oy, q.ty + drift * 0.7, local);
        const s = toScreen(x, y);

        const verified = q.ty < scanY ? 1 : 0;
        const col = verified ? RGB.ivory : RGB.steel;
        const alpha = (0.1 + local * 0.55) * (verified ? 1 : 0.55) + trusted * 0.15;

        ctx.fillStyle = withAlpha(col, Math.min(0.9, alpha));
        ctx.beginPath();
        ctx.arc(s.x, s.y, q.size * (0.55 + local * 0.65), 0, Math.PI * 2);
        ctx.fill();

        if (q.edge && local > 0.8 && verified) {
          ctx.strokeStyle = withAlpha(RGB.lavender, 0.22 * scanned);
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.arc(s.x, s.y, q.size * 3.4 + Math.sin(t * 2 + q.seed) * 1.2, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      /* ── rejected approaches ───────────────────────── */
      intruders.forEach((it) => {
        // Each intruder runs its own approach → bounce → retreat cycle.
        const cycle = (t * it.speed + it.phase) % 1;
        const approach = cycle < 0.5 ? cycle / 0.5 : 1 - (cycle - 0.5) / 0.5;
        const bounced = cycle > 0.5;
        const dist = lerp(2.5, 1.06, smoothstep(approach));
        const a = it.a + t * 0.05;
        const s = toScreen(Math.cos(a) * dist, Math.sin(a) * dist * 0.9);

        const col = bounced ? RGB.coral : RGB.steel;
        const alpha = (0.18 + approach * 0.45) * (1 - trusted * 0.35);
        ctx.fillStyle = withAlpha(col, alpha);
        ctx.beginPath();
        ctx.arc(s.x, s.y, it.size, 0, Math.PI * 2);
        ctx.fill();

        // Contact flare at the boundary.
        if (approach > 0.9) {
          const flare = (approach - 0.9) / 0.1;
          const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 26);
          g.addColorStop(0, withAlpha(RGB.coral, 0.32 * flare));
          g.addColorStop(1, withAlpha(RGB.coral, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(s.x, s.y, 26, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      /* ── outline, drawn as it locks ────────────────── */
      const outlineA = smoothstep(mapRange(assemble, 0.35, 1, 0, 1));
      if (outlineA > 0.01) {
        ctx.strokeStyle = withAlpha(RGB.ivory, 0.16 + outlineA * 0.34 + trusted * 0.2);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        SHIELD.forEach(([x, y], i) => {
          const s = toScreen(x, y);
          if (i === 0) ctx.moveTo(s.x, s.y);
          else ctx.lineTo(s.x, s.y);
        });
        ctx.closePath();
        ctx.stroke();

        ctx.strokeStyle = withAlpha(RGB.lavender, 0.1 * outlineA);
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        SHIELD.forEach(([x, y], i) => {
          const s = toScreen(x * 0.82, y * 0.82);
          if (i === 0) ctx.moveTo(s.x, s.y);
          else ctx.lineTo(s.x, s.y);
        });
        ctx.closePath();
        ctx.stroke();
      }

      /* ── settled halo ──────────────────────────────── */
      if (trusted > 0.02) {
        const g = ctx.createRadialGradient(cx, cy, unit * 0.4, cx, cy, unit * 2.1);
        g.addColorStop(0, withAlpha(RGB.lavender, 0.08 * trusted));
        g.addColorStop(1, withAlpha(RGB.abyss, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, unit * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'source-over';
    },
    { reduced, deps: [isMobile] }
  );

  return <canvas ref={canvasRef} className="canvas-layer" aria-hidden="true" />;
}
