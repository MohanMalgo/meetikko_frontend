import { useMemo, useRef } from 'react';
import { useCanvas2D } from '@/hooks/useCanvas2D';
import { pointer } from '@/lib/pointer';
import { spherePoint, rotateYX, project, clamp, lerp, mapRange, smoothstep, makeRandom } from '@/lib/math';
import { RGB, withAlpha, mixRGB } from '@/lib/palette';

/**
 * A world made of people.
 *
 * Neighbours come from the Fibonacci spiral itself (i+1 walks the spiral, i+√n
 * jumps a ring), which gives an organic mesh for the price of two array lookups
 * instead of an O(n²) proximity search over thousands of nodes.
 */
function buildSphere(count) {
  const rnd = makeRandom(60601);
  const ring = Math.max(1, Math.round(Math.sqrt(count)));
  const nodes = Array.from({ length: count }, (_, i) => {
    const p = spherePoint(i, count, 1);
    return {
      p,
      r: 0.94 + rnd() * 0.12,
      seed: rnd(),
      warm: rnd() > 0.9,
      hub: rnd() > 0.985,
      n1: (i + 1) % count,
      n2: (i + ring) % count,
    };
  });

  // Origin of the spread — one person.
  const seedIndex = Math.floor(count * 0.36);
  const seedDir = nodes[seedIndex].p;
  nodes.forEach((n) => {
    const dot = n.p.x * seedDir.x + n.p.y * seedDir.y + n.p.z * seedDir.z;
    n.geo = Math.acos(clamp(dot, -1, 1)) / Math.PI; // 0 at seed, 1 antipodal
  });

  return { nodes, seedIndex };
}

export function NetworkSphere({ progressRef, reduced = false, isMobile = false }) {
  const count = isMobile ? 520 : 1500;
  const model = useMemo(() => buildSphere(count), [count]);
  const rot = useRef({ x: -0.16, y: 0 });

  const canvasRef = useCanvas2D(
    (ctx, env) => {
      const { w, h, t, dt } = env;
      const p = clamp(progressRef?.current ?? 0);
      const cx = w / 2;
      const cy = h / 2;

      // The world literally gets bigger: the sphere grows and the camera closes in,
      // until the mesh runs off every edge of the viewport.
      const grow = smoothstep(mapRange(p, 0.1, 1, 0, 1));
      const unit = Math.min(w, h) * (0.3 + grow * (isMobile ? 0.5 : 0.62));
      const camZ = lerp(1900, 1150, grow);
      const spreadFront = smoothstep(mapRange(p, 0.16, 0.88, 0, 1));

      rot.current.y += dt * 0.055;
      rot.current.x = lerp(rot.current.x, -0.16 + pointer.sy * 0.2, 1 - Math.exp(-2.2 * dt));
      const ry = rot.current.y + pointer.sx * 0.28;
      const rx = rot.current.x;

      const { nodes } = model;
      const S = new Float32Array(nodes.length * 2);
      const D = new Float32Array(nodes.length);
      const A = new Float32Array(nodes.length);
      const vis = new Uint8Array(nodes.length);

      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        const r = unit * n.r;
        const rotated = rotateYX({ x: n.p.x * r, y: n.p.y * r, z: n.p.z * r }, ry, rx);
        const pr = project(rotated, cx, cy, 900, camZ);
        if (!pr) { vis[i] = 0; continue; }
        S[i * 2] = pr.x;
        S[i * 2 + 1] = pr.y;
        D[i] = clamp((r - rotated.z) / (r * 2));
        // Activation front, with a soft edge so it reads as spreading, not switching.
        A[i] = clamp(mapRange(spreadFront - n.geo, -0.06, 0.1, 0, 1));
        vis[i] = 1;
      }

      ctx.globalCompositeOperation = 'lighter';

      /* ── connections between activated neighbours ──── */
      ctx.lineWidth = 0.6;
      for (let i = 0; i < nodes.length; i += 1) {
        if (!vis[i] || A[i] < 0.04) continue;
        const n = nodes[i];
        for (let k = 0; k < 2; k += 1) {
          const j = k === 0 ? n.n1 : n.n2;
          if (!vis[j] || A[j] < 0.04) continue;
          if (D[i] < 0.42 && D[j] < 0.42) continue; // skip the far side
          const x1 = S[i * 2];
          const y1 = S[i * 2 + 1];
          const x2 = S[j * 2];
          const y2 = S[j * 2 + 1];
          if (Math.abs(x1 - x2) > w * 0.4) continue; // wrap-around artefacts
          const strength = Math.min(A[i], A[j]);
          const alpha = strength * 0.16 * ((D[i] + D[j]) / 2);
          if (alpha < 0.01) continue;
          ctx.strokeStyle = withAlpha(n.warm ? RGB.coral : RGB.violetSoft, alpha);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }

      /* ── nodes ─────────────────────────────────────── */
      for (let i = 0; i < nodes.length; i += 1) {
        if (!vis[i]) continue;
        const n = nodes[i];
        const depth = D[i];
        const act = A[i];
        const x = S[i * 2];
        const y = S[i * 2 + 1];

        const base = 0.05 + depth * 0.2;
        const alpha = base + act * depth * 0.65;
        if (alpha < 0.015) continue;

        const col = act > 0.1 ? mixRGB(n.warm ? RGB.coralSoft : RGB.lavender, RGB.ivory, act * 0.6) : RGB.steel;
        const r = (0.5 + depth * 0.9) * (1 + act * 0.9) * (n.hub ? 2.1 : 1);

        ctx.fillStyle = withAlpha(col, Math.min(0.95, alpha));
        if (r < 0.9) {
          ctx.fillRect(x, y, 1, 1); // cheap path for the thousands of far nodes
        } else {
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Hubs flare briefly as the front reaches them.
        if (n.hub && act > 0.05) {
          const pulse = 0.5 + 0.5 * Math.sin(t * 1.8 + n.seed * 10);
          const R = 16 + pulse * 10;
          const g = ctx.createRadialGradient(x, y, 0, x, y, R);
          g.addColorStop(0, withAlpha(RGB.coral, 0.24 * act * depth));
          g.addColorStop(1, withAlpha(RGB.coral, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, R, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      /* ── the first node, still visibly the origin ──── */
      const s = model.seedIndex;
      if (vis[s]) {
        const x = S[s * 2];
        const y = S[s * 2 + 1];
        const R = 30 + Math.sin(t * 1.4) * 6;
        const g = ctx.createRadialGradient(x, y, 0, x, y, R);
        g.addColorStop(0, withAlpha(RGB.ivory, 0.55 * D[s]));
        g.addColorStop(0.3, withAlpha(RGB.coral, 0.2 * D[s]));
        g.addColorStop(1, withAlpha(RGB.coral, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, R, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = withAlpha(RGB.ivory, 0.32 * D[s]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, 10 + ((t * 26) % 42), 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.globalCompositeOperation = 'source-over';
    },
    { reduced, deps: [isMobile] }
  );

  return <canvas ref={canvasRef} className="canvas-layer" aria-hidden="true" />;
}
