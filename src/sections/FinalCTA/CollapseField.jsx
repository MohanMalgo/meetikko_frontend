import { useRef } from 'react';
import { useCanvas2D } from '@/hooks/useCanvas2D';
import { pointer } from '@/lib/pointer';
import { clamp, lerp, mapRange, smoothstep, makeRandom, wave } from '@/lib/math';
import { RGB, withAlpha, mixRGB } from '@/lib/palette';

/**
 * The last field. Everything the page has been scattering for ten sections
 * collapses back into the single point it started from — and when the cursor is
 * over the CTA, the point starts reaching for it.
 */
export function CollapseField({ progressRef, attractRef, reduced = false, isMobile = false }) {
  const state = useRef(null);

  const canvasRef = useCanvas2D(
    (ctx, env) => {
      const { w, h, t, dt } = env;
      const p = clamp(progressRef?.current ?? 0);
      const cx = w / 2;
      const cy = h / 2;

      if (!state.current || state.current.w !== w) {
        const rnd = makeRandom(31415);
        state.current = {
          w,
          pts: Array.from({ length: isMobile ? 90 : 200 }, () => {
            const a = rnd() * Math.PI * 2;
            const d = 0.25 + rnd() * 1.15;
            return {
              a,
              d,
              seed: rnd() * 100,
              size: 0.5 + rnd() * 1.6,
              warm: rnd() > 0.72,
              sp: 0.3 + rnd() * 1.1,
              x: 0,
              y: 0,
              init: false,
            };
          }),
        };
      }

      const collapse = smoothstep(mapRange(p, 0.05, 0.62, 0, 1));
      const attract = attractRef?.current ?? 0;
      const span = Math.max(w, h) * 0.62;

      ctx.globalCompositeOperation = 'lighter';

      state.current.pts.forEach((q) => {
        const swirl = q.a + t * 0.12 * q.sp * (1 - collapse * 0.4);
        const radius = lerp(q.d * span, q.d * span * 0.1, collapse) * (1 + wave(t * 0.3, q.seed) * 0.06);
        let tx = cx + Math.cos(swirl) * radius;
        let ty = cy + Math.sin(swirl) * radius * 0.86;

        // Hovering the CTA bends the whole field toward the cursor.
        if (attract > 0.01 && pointer.active) {
          const pull = attract * clamp(1 - Math.hypot(tx - pointer.x, ty - pointer.y) / (span * 1.2)) * 0.85;
          tx = lerp(tx, pointer.x, pull);
          ty = lerp(ty, pointer.y, pull);
        }

        if (!q.init) { q.x = tx; q.y = ty; q.init = true; }
        const k = 1 - Math.exp(-5 * dt);
        q.x += (tx - q.x) * k;
        q.y += (ty - q.y) * k;

        const alpha = 0.14 + collapse * 0.32 + attract * 0.25;
        ctx.fillStyle = withAlpha(q.warm ? RGB.coralSoft : RGB.lavender, alpha);
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.size * (0.7 + collapse * 0.5), 0, Math.PI * 2);
        ctx.fill();
      });

      /* The remaining object. */
      const orbR = Math.min(w, h) * (0.045 + collapse * 0.035) * (1 + Math.sin(t * 1.1) * 0.04 + attract * 0.35);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, orbR * 9);
      const col = mixRGB(RGB.violetSoft, RGB.coral, 0.35 + attract * 0.4);
      g.addColorStop(0, withAlpha(RGB.ivory, 0.6 * (0.4 + collapse * 0.6)));
      g.addColorStop(0.08, withAlpha(col, 0.42 * (0.4 + collapse * 0.6)));
      g.addColorStop(0.4, withAlpha(col, 0.1));
      g.addColorStop(1, withAlpha(RGB.abyss, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, orbR * 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = withAlpha(RGB.ivory, 0.12 + attract * 0.2);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, orbR * 3.4, orbR * 1.2, t * 0.24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, orbR * 2.4, orbR * 3.1, -t * 0.18, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalCompositeOperation = 'source-over';
    },
    { reduced, deps: [isMobile] }
  );

  return <canvas ref={canvasRef} className="canvas-layer" aria-hidden="true" />;
}
