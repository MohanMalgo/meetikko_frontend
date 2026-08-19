import { useRef } from 'react';
import { useCanvas2D } from '@/hooks/useCanvas2D';
import { pointer } from '@/lib/pointer';
import { rotateYX, project, clamp, lerp, smoothstep } from '@/lib/math';
import { RGB, withAlpha, mixRGB } from '@/lib/palette';
import { TRAITS } from './traits';

const KEYS = ['a1', 'f1', 'a2', 'f2', 'a3', 'f3', 'twist', 'elong', 'colorT', 'spin'];

/** Blend two coefficient sets — this is the morph. */
function blendShape(a, b, t) {
  const out = {};
  for (let i = 0; i < KEYS.length; i += 1) {
    const k = KEYS[i];
    out[k] = lerp(a[k], b[k], t);
  }
  return out;
}

/**
 * Contour-line sculpture.
 *
 * The surface is drawn as a stack of latitude rings whose radius is displaced by
 * three harmonics. Drawing it as contours instead of a filled mesh gives a
 * translucent, layered object — you can see the far side through the near side,
 * which is what sells the volume without any 3D library.
 */
export function PersonalitySculpture({ progressRef, reduced = false, isMobile = false }) {
  const rot = useRef({ x: -0.1, y: 0 });

  const RINGS = isMobile ? 26 : 40;
  const SEGS = isMobile ? 46 : 76;

  const canvasRef = useCanvas2D(
    (ctx, env) => {
      const { w, h, t, dt } = env;
      const p = clamp(progressRef?.current ?? 0);
      const cx = w / 2;
      const cy = h / 2;
      const unit = Math.min(w, h) * (isMobile ? 0.34 : 0.33);

      /* Position within the trait sequence, with a plateau on each trait so the
         shape settles before it starts becoming the next one. */
      const span = 1 / (TRAITS.length - 1);
      const idx = clamp(p / span, 0, TRAITS.length - 1.0001);
      const i0 = Math.floor(idx);
      const i1 = Math.min(TRAITS.length - 1, i0 + 1);
      const localT = smoothstep(clamp((idx - i0 - 0.15) / 0.7));
      const s = blendShape(TRAITS[i0].shape, TRAITS[i1].shape, localT);

      rot.current.y += dt * s.spin;
      rot.current.x = lerp(rot.current.x, -0.1 + pointer.sy * 0.26, 1 - Math.exp(-2.4 * dt));
      const ry = rot.current.y + pointer.sx * 0.36;
      const rx = rot.current.x;

      const col = mixRGB(RGB.violetSoft, RGB.coral, s.colorT);
      const colB = mixRGB(RGB.abyss, RGB.magenta, s.colorT);

      ctx.globalCompositeOperation = 'lighter';

      const surface = (theta, phi) => {
        const baseR = Math.sin(theta);
        const y = Math.cos(theta) * s.elong;
        const d =
          1 +
          s.a1 * Math.sin(s.f1 * phi + s.twist * y * 2 + t * 0.45) +
          s.a2 * Math.sin(s.f2 * phi - t * 0.32 + y * 3) +
          s.a3 * Math.cos(s.f3 * theta * 2.4 + t * 0.28);
        const r = baseR * d * unit;
        return { x: Math.cos(phi) * r, y: y * unit * d * 0.9, z: Math.sin(phi) * r };
      };

      /* ── latitude contours ─────────────────────────── */
      for (let i = 1; i < RINGS; i += 1) {
        const theta = (i / RINGS) * Math.PI;
        const pts = [];
        for (let j = 0; j <= SEGS; j += 1) {
          const phi = (j / SEGS) * Math.PI * 2;
          const rotated = rotateYX(surface(theta, phi), ry, rx);
          const pr = project(rotated, cx, cy, 900, 1700);
          if (!pr) continue;
          pts.push({ ...pr, depth: clamp((unit - rotated.z) / (unit * 2)) });
        }
        if (pts.length < 3) continue;

        ctx.lineWidth = 0.85;
        for (let j = 1; j < pts.length; j += 1) {
          const a = pts[j - 1];
          const b = pts[j];
          const depth = (a.depth + b.depth) / 2;
          // Back-facing contours stay visible but faint — that translucency is the point.
          const alpha = 0.035 + Math.pow(depth, 2.2) * 0.42;
          ctx.strokeStyle = withAlpha(depth > 0.55 ? col : colB, alpha);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      /* ── sparse meridians for cross-structure ──────── */
      const MERID = isMobile ? 6 : 10;
      for (let m = 0; m < MERID; m += 1) {
        const phi = (m / MERID) * Math.PI * 2;
        let prevPt = null;
        for (let i = 0; i <= RINGS; i += 1) {
          const theta = (i / RINGS) * Math.PI;
          const rotated = rotateYX(surface(theta, phi), ry, rx);
          const pr = project(rotated, cx, cy, 900, 1700);
          if (!pr) { prevPt = null; continue; }
          const depth = clamp((unit - rotated.z) / (unit * 2));
          if (prevPt) {
            ctx.strokeStyle = withAlpha(RGB.lavender, 0.02 + Math.pow(depth, 2.4) * 0.2);
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(prevPt.x, prevPt.y);
            ctx.lineTo(pr.x, pr.y);
            ctx.stroke();
          }
          prevPt = pr;
        }
      }

      /* ── inner light + orbiting witnesses ──────────── */
      const glowR = unit * 1.15;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowR);
      g.addColorStop(0, withAlpha(col, 0.16));
      g.addColorStop(0.5, withAlpha(colB, 0.05));
      g.addColorStop(1, withAlpha(colB, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
      ctx.fill();

      for (let k = 0; k < 3; k += 1) {
        const a = t * (0.22 + k * 0.09) + k * 2.1;
        const R = unit * (1.35 + k * 0.16);
        const rotated = rotateYX(
          { x: Math.cos(a) * R, y: Math.sin(a * 0.7) * R * 0.4, z: Math.sin(a) * R },
          ry * 0.6,
          rx
        );
        const pr = project(rotated, cx, cy, 900, 1700);
        if (!pr) continue;
        const depth = clamp((R - rotated.z) / (R * 2));
        ctx.fillStyle = withAlpha(RGB.coralSoft, 0.2 + depth * 0.6);
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, (1.4 + depth * 1.6) * pr.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'source-over';
    },
    { reduced, deps: [isMobile] }
  );

  return <canvas ref={canvasRef} className="canvas-layer" aria-hidden="true" />;
}
