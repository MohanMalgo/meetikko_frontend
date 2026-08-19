import { useMemo, useRef } from 'react';
import { useCanvas2D } from '@/hooks/useCanvas2D';
import { pointer } from '@/lib/pointer';
import { makeRandom, clamp, lerp, mapRange, smoothstep, wave } from '@/lib/math';
import { RGB, withAlpha, mixRGB } from '@/lib/palette';

/** Rejection-sample points inside an abstract standing figure. */
function figurePoints(count, seed) {
  const rnd = makeRandom(seed);
  const inside = (x, y) => {
    const head = ((x) / 0.15) ** 2 + ((y + 0.66) / 0.16) ** 2 < 1;
    const torso = ((x) / 0.23) ** 2 + ((y + 0.06) / 0.38) ** 2 < 1;
    const legs = Math.abs(x) > 0.02 && Math.abs(x) < 0.17 && y > 0.3 && y < 0.86;
    return head || torso || legs;
  };
  const pts = [];
  let guard = 0;
  while (pts.length < count && guard < count * 60) {
    guard += 1;
    const x = (rnd() - 0.5) * 0.9;
    const y = (rnd() - 0.5) * 2;
    if (!inside(x, y)) continue;
    pts.push({
      bx: x,
      by: y,
      z: (rnd() - 0.5) * 0.5,
      seed: rnd() * 100,
      size: 0.5 + rnd() * 1.5,
      drift: 0.4 + rnd() * 1.2,
      bright: rnd() > 0.86,
    });
  }
  return pts;
}

/**
 * Two particle fields that fall into each other.
 *
 * The convergence is staged: drift → attraction → filaments between nearest
 * counterparts → a single shared orbit. The reveal number is DOM; everything
 * that makes the number feel *earned* happens here.
 */
export function CompatibilityField({ progressRef, reduced = false, isMobile = false }) {
  const count = isMobile ? 130 : 260;
  const a = useMemo(() => figurePoints(count, 1201), [count]);
  const b = useMemo(() => figurePoints(count, 9042), [count]);
  const spin = useRef(0);

  const canvasRef = useCanvas2D(
    (ctx, env) => {
      const { w, h, t, dt } = env;
      const p = clamp(progressRef?.current ?? 0);
      const cx = w / 2;
      const cy = h / 2;
      const unit = Math.min(w, h) * (isMobile ? 0.3 : 0.32);

      const approach = smoothstep(mapRange(p, 0.12, 0.58, 0, 1));
      const merge = smoothstep(mapRange(p, 0.42, 0.78, 0, 1));
      const settle = smoothstep(mapRange(p, 0.68, 1, 0, 1));

      const gap = lerp(isMobile ? 0.34 : 0.42, 0.055, approach) * Math.min(w, h) * 2;
      const parallax = pointer.sx * 14;

      spin.current += dt * (0.1 + merge * 0.5);

      ctx.globalCompositeOperation = 'lighter';

      const place = (pt, side) => {
        const wob = wave(t * 0.4 * pt.drift, pt.seed);
        const wob2 = wave(t * 0.33 * pt.drift, pt.seed + 17);
        // As they merge, each particle is pulled onto a shared orbit around the centre.
        const orbitA = pt.seed * 0.0628 + spin.current * (side > 0 ? 1 : -1);
        const orbitR = (0.34 + (pt.seed % 10) * 0.028) * unit * 1.5;
        const ox = Math.cos(orbitA) * orbitR;
        const oy = Math.sin(orbitA) * orbitR * 0.52;

        const fx = cx + side * gap * 0.5 + pt.bx * unit + wob * 5 + parallax * (0.4 + pt.z);
        const fy = cy + pt.by * unit * 0.92 + wob2 * 5;

        return {
          x: lerp(fx, cx + ox + wob * 7, merge),
          y: lerp(fy, cy + oy + wob2 * 7, merge),
          depth: 0.5 + pt.z,
        };
      };

      const A = a.map((pt) => ({ ...place(pt, -1), pt }));
      const B = b.map((pt) => ({ ...place(pt, 1), pt }));

      /* ── filaments between counterparts ─────────────── */
      const filaments = isMobile ? 26 : 46;
      const filamentAlpha = smoothstep(mapRange(p, 0.24, 0.55, 0, 1)) * (1 - settle * 0.45);
      if (filamentAlpha > 0.01) {
        ctx.lineWidth = 0.75;
        for (let i = 0; i < filaments; i += 1) {
          const s = A[(i * 5) % A.length];
          const e = B[(i * 7 + 3) % B.length];
          if (!s || !e) continue;
          const bow = Math.sin(t * 0.6 + i) * 26 * (1 - merge * 0.7);
          const mx = (s.x + e.x) / 2;
          const my = (s.y + e.y) / 2 + bow;
          ctx.strokeStyle = withAlpha(mixRGB(RGB.violetSoft, RGB.coral, 0.5), filamentAlpha * 0.3);
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.quadraticCurveTo(mx, my, e.x, e.y);
          ctx.stroke();

          // A charge running the filament — the signal actually crossing.
          const tt = ((t * 0.35 + i * 0.13) % 1);
          const it = 1 - tt;
          ctx.fillStyle = withAlpha(RGB.ivory, filamentAlpha * 0.7 * Math.sin(tt * Math.PI));
          ctx.beginPath();
          ctx.arc(
            it * it * s.x + 2 * it * tt * mx + tt * tt * e.x,
            it * it * s.y + 2 * it * tt * my + tt * tt * e.y,
            1.5,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      /* ── the two fields ─────────────────────────────── */
      const drawField = (list, baseCol) => {
        for (let i = 0; i < list.length; i += 1) {
          const q = list[i];
          // Colour blends toward ivory as the fields merge — no longer his or hers.
          const col = mixRGB(baseCol, RGB.ivory, merge * 0.75);
          const alpha = (0.14 + q.depth * 0.5) * (q.pt.bright ? 1.5 : 1) * (0.55 + merge * 0.45);
          ctx.fillStyle = withAlpha(col, Math.min(0.95, alpha));
          ctx.beginPath();
          ctx.arc(q.x, q.y, q.pt.size * (0.6 + q.depth * 0.8), 0, Math.PI * 2);
          ctx.fill();
        }
      };
      drawField(A, RGB.violetSoft);
      drawField(B, RGB.coral);

      /* ── shared orbit rings after the merge ─────────── */
      if (merge > 0.05) {
        for (let r = 0; r < 3; r += 1) {
          const R = unit * (0.85 + r * 0.32) * (0.7 + merge * 0.3);
          const tilt = 0.34 + r * 0.08;
          ctx.strokeStyle = withAlpha(r % 2 ? RGB.coral : RGB.violetSoft, merge * (0.16 - r * 0.035));
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.ellipse(cx, cy, R, R * tilt, spin.current * (r % 2 ? -0.25 : 0.25), 0, Math.PI * 2);
          ctx.stroke();

          const ang = spin.current * (r % 2 ? -0.9 : 0.9) + r * 2;
          const rot = spin.current * (r % 2 ? -0.25 : 0.25);
          const ex = Math.cos(ang) * R;
          const ey = Math.sin(ang) * R * tilt;
          const px = cx + ex * Math.cos(rot) - ey * Math.sin(rot);
          const py = cy + ex * Math.sin(rot) + ey * Math.cos(rot);
          ctx.fillStyle = withAlpha(RGB.ivory, merge * 0.8);
          ctx.beginPath();
          ctx.arc(px, py, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      /* ── the centre gets brighter as it resolves ────── */
      const coreA = merge * (0.5 + Math.sin(t * 1.6) * 0.06);
      if (coreA > 0.01) {
        const R = unit * (0.5 + merge * 0.75);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
        g.addColorStop(0, withAlpha(RGB.ivory, coreA * 0.5));
        g.addColorStop(0.22, withAlpha(RGB.pinkMist, coreA * 0.22));
        g.addColorStop(0.6, withAlpha(RGB.violet, coreA * 0.08));
        g.addColorStop(1, withAlpha(RGB.abyss, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'source-over';
    },
    { reduced, deps: [isMobile] }
  );

  return <canvas ref={canvasRef} className="canvas-layer" aria-hidden="true" />;
}
