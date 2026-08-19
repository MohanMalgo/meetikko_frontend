import { useRef } from 'react';
import { useCanvas2D } from '@/hooks/useCanvas2D';
import { pointer } from '@/lib/pointer';
import { scrollState } from '@/lib/scroll';
import { makeRandom, clamp, wave } from '@/lib/math';
import { RGB, withAlpha } from '@/lib/palette';

/**
 * Ambient depth field sitting behind the entire page.
 *
 * These are people, not stars: each point carries a depth `z`, drifts on its own
 * slow orbit, brightens as the cursor approaches, and briefly links to a
 * neighbour when the two happen to pass close — connections that appear and
 * dissolve rather than a static constellation mesh.
 */
export function ParticleField({ density = 1, reduced = false, className = '' }) {
  const state = useRef(null);

  const build = (w, h) => {
    const isSmall = w < 768;
    const count = Math.round((isSmall ? 34 : 78) * density);
    const rnd = makeRandom(4711);
    return Array.from({ length: count }, (_, i) => ({
      x: rnd() * w,
      y: rnd() * h,
      z: 0.18 + rnd() * 0.82,
      seed: rnd() * 100,
      speed: 0.1 + rnd() * 0.5,
      warm: rnd() > 0.78,
      i,
    }));
  };

  const canvasRef = useCanvas2D(
    (ctx, env) => {
      const { w, h, t } = env;
      if (!state.current || state.current.w !== w || state.current.h !== h) {
        state.current = { w, h, pts: build(w, h) };
      }
      const pts = state.current.pts;
      const parallax = scrollState.y * 0.035;
      const px = pointer.active ? pointer.x : -9999;
      const py = pointer.active ? pointer.y : -9999;

      const drawn = [];

      for (let i = 0; i < pts.length; i += 1) {
        const p = pts[i];
        // Slow independent orbit, amplitude scaled by depth so far points barely move.
        const dx = wave(t * 0.09 * p.speed, p.seed) * 46 * p.z;
        const dy = wave(t * 0.075 * p.speed, p.seed + 31) * 34 * p.z;
        let sy = p.y + dy - parallax * p.z;
        // Wrap vertically so the field never empties out on long scrolls.
        sy = ((sy % (h + 200)) + h + 200) % (h + 200) - 100;
        const sx = p.x + dx;

        const dist = Math.hypot(sx - px, sy - py);
        const pull = clamp(1 - dist / 190);
        const nx = sx + (px - sx) * pull * 0.12 * p.z;
        const ny = sy + (py - sy) * pull * 0.12 * p.z;

        const base = 0.1 + p.z * 0.3;
        const alpha = base + pull * 0.55;
        const r = (0.5 + p.z * 1.5) * (1 + pull * 1.1);
        const col = p.warm ? RGB.coralSoft : RGB.lavender;

        ctx.fillStyle = withAlpha(col, alpha * 0.9);
        ctx.beginPath();
        ctx.arc(nx, ny, r, 0, Math.PI * 2);
        ctx.fill();

        if (pull > 0.05) {
          ctx.fillStyle = withAlpha(col, pull * 0.1);
          ctx.beginPath();
          ctx.arc(nx, ny, r * 6, 0, Math.PI * 2);
          ctx.fill();
        }

        drawn.push({ x: nx, y: ny, z: p.z, pull, warm: p.warm });
      }

      // Transient links — only between points at similar depth, so the mesh reads
      // spatial instead of flat.
      ctx.lineWidth = 0.6;
      for (let i = 0; i < drawn.length; i += 1) {
        for (let j = i + 1; j < drawn.length; j += 1) {
          const a = drawn[i];
          const b = drawn[j];
          if (Math.abs(a.z - b.z) > 0.3) continue;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          const reach = 132;
          if (d > reach) continue;
          const alpha = (1 - d / reach) * 0.14 * (0.4 + (a.pull + b.pull));
          if (alpha < 0.012) continue;
          ctx.strokeStyle = withAlpha(a.warm || b.warm ? RGB.coral : RGB.violetSoft, alpha);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    },
    { reduced, rootMargin: '0px' }
  );

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
