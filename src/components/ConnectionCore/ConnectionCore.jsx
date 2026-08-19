import { useMemo, useRef } from 'react';
import { useCanvas2D } from '@/hooks/useCanvas2D';
import { pointer } from '@/lib/pointer';
import { makeRandom, spherePoint, rotateYX, project, clamp, wave, lerp } from '@/lib/math';
import { RGB, withAlpha, mixRGB } from '@/lib/palette';

/**
 * "Connection Core" — the hero object.
 *
 * Deliberately NOT a wireframe globe. The shell radius is noise-modulated per
 * point so the silhouette stays irregular and organic; orbit rings are tilted
 * ellipses carrying travellers; outlying nodes hang off curved tethers.
 * Everything runs through one shared perspective transform, so pointer parallax
 * and scroll depth move the whole structure as a single object.
 */
function buildCore({ shellCount, orbitCount, satelliteCount }) {
  const rnd = makeRandom(20260419);

  const shell = Array.from({ length: shellCount }, (_, i) => {
    const p = spherePoint(i, shellCount, 1);
    // Per-point radius wobble — this is what breaks the "globe" read.
    return {
      base: p,
      bump: 0.74 + rnd() * 0.5,
      seed: rnd() * 100,
      size: 0.5 + rnd() * 1.5,
      warm: rnd() > 0.8,
      pulse: 0.5 + rnd() * 1.4,
    };
  });

  const orbits = Array.from({ length: orbitCount }, (_, i) => ({
    radius: 1.28 + i * 0.34 + rnd() * 0.1,
    tiltX: (rnd() - 0.5) * 1.5,
    tiltZ: (rnd() - 0.5) * 1.1,
    speed: (0.1 + rnd() * 0.18) * (rnd() > 0.5 ? 1 : -1),
    phase: rnd() * Math.PI * 2,
    warm: i % 2 === 1,
    travellers: 1 + Math.round(rnd()),
  }));

  const satellites = Array.from({ length: satelliteCount }, (_, i) => {
    const p = spherePoint(i * 3 + 1, satelliteCount * 3 + 2, 1);
    return {
      dir: p,
      dist: 1.75 + rnd() * 0.95,
      seed: rnd() * 100,
      size: 1.8 + rnd() * 1.6,
      warm: rnd() > 0.55,
    };
  });

  return { shell, orbits, satellites };
}

export function ConnectionCore({
  progressRef,
  reduced = false,
  scale = 1,
  className = 'canvas-layer',
  intensity = 1,
  quality = 'high',
}) {
  const rot = useRef({ x: -0.22, y: 0 });

  const model = useMemo(
    () =>
      buildCore(
        quality === 'low'
          ? { shellCount: 90, orbitCount: 3, satelliteCount: 5 }
          : { shellCount: 190, orbitCount: 4, satelliteCount: 7 }
      ),
    [quality]
  );

  const canvasRef = useCanvas2D(
    (ctx, env) => {
      const { w, h, t, dt } = env;
      const p = progressRef?.current ?? 0;
      const cx = w / 2;
      const cy = h / 2;
      const unit = Math.min(w, h) * 0.29 * scale;

      // Scroll pushes the object back into the page instead of merely scaling it,
      // so perspective genuinely changes and near points separate from far ones.
      const camZ = 1500 + p * 2600;
      const fade = clamp(1 - p * 1.35) * intensity;
      if (fade <= 0.005) return;

      rot.current.y += dt * 0.12;
      rot.current.x = lerp(rot.current.x, -0.22 + pointer.sy * 0.34, 1 - Math.exp(-3 * dt));

      const ry = rot.current.y + pointer.sx * 0.42;
      const rx = rot.current.x;

      ctx.globalCompositeOperation = 'lighter';

      /* ── core halo ──────────────────────────────────── */
      const haloR = unit * (1.05 + Math.sin(t * 0.6) * 0.04) * (900 / camZ) * 1.6;
      const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, haloR);
      halo.addColorStop(0, withAlpha(RGB.ivory, 0.5 * fade));
      halo.addColorStop(0.12, withAlpha(RGB.violetSoft, 0.28 * fade));
      halo.addColorStop(0.42, withAlpha(RGB.violet, 0.09 * fade));
      halo.addColorStop(1, withAlpha(RGB.abyss, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
      ctx.fill();

      /* ── shell points ───────────────────────────────── */
      const projected = [];
      for (let i = 0; i < model.shell.length; i += 1) {
        const s = model.shell[i];
        const breathe = 1 + wave(t * 0.5 * s.pulse, s.seed) * 0.07;
        const r = unit * s.bump * breathe;
        const rotated = rotateYX(
          { x: s.base.x * r, y: s.base.y * r, z: s.base.z * r },
          ry,
          rx
        );
        const pr = project(rotated, cx, cy, 900, camZ);
        if (!pr) continue;
        // Depth cue: points behind the centre dim and shrink.
        projected.push({ ...pr, depth: clamp((r - rotated.z) / (r * 2)), s, z: rotated.z });
      }

      // Near-neighbour links inside the shell, front hemisphere only.
      ctx.lineWidth = 0.55;
      const reach = unit * 0.42;
      for (let i = 0; i < projected.length; i += 1) {
        const a = projected[i];
        if (a.z > 0) continue;
        for (let j = i + 1; j < projected.length; j += 1) {
          const b = projected[j];
          if (b.z > 0) continue;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > reach) continue;
          const alpha = (1 - d / reach) * 0.16 * a.depth * b.depth * fade;
          if (alpha < 0.008) continue;
          ctx.strokeStyle = withAlpha(RGB.violetSoft, alpha);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      projected.forEach((pt) => {
        const col = pt.s.warm ? RGB.coralSoft : mixRGB(RGB.lavender, RGB.ivory, pt.depth * 0.5);
        ctx.fillStyle = withAlpha(col, (0.14 + pt.depth * 0.72) * fade);
        ctx.beginPath();
        ctx.arc(
          pt.x,
          pt.y,
          Math.max(0.35, pt.s.size * pt.scale * (0.5 + pt.depth * 0.9)),
          0,
          Math.PI * 2
        );
        ctx.fill();
      });

      /* ── orbit rings and travellers ─────────────────── */
      const steps = quality === 'low' ? 46 : 76;
      model.orbits.forEach((o) => {
        const R = unit * o.radius;
        const ringPoint = (a) => {
          const local = {
            x: Math.cos(a) * R,
            y: Math.sin(a) * R * 0.34 * (1 + o.tiltZ * 0.4),
            z: Math.sin(a) * R,
          };
          const rotated = rotateYX(rotateYX(local, o.tiltZ, o.tiltX), ry * 0.72 + o.phase * 0.1, rx);
          const pr = project(rotated, cx, cy, 900, camZ);
          return pr ? { ...pr, z: rotated.z } : null;
        };

        ctx.lineWidth = 0.8;
        let prev = ringPoint(0);
        for (let i = 1; i <= steps; i += 1) {
          const next = ringPoint((i / steps) * Math.PI * 2);
          if (prev && next) {
            const depth = clamp((R - next.z) / (R * 2));
            ctx.strokeStyle = withAlpha(
              o.warm ? RGB.coral : RGB.violetSoft,
              (0.03 + depth * 0.3) * fade * (o.warm ? 0.8 : 1)
            );
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(next.x, next.y);
            ctx.stroke();
          }
          prev = next;
        }

        for (let k = 0; k < o.travellers; k += 1) {
          const a = t * o.speed + o.phase + (k / o.travellers) * Math.PI * 2;
          const pr = ringPoint(a);
          if (!pr) continue;
          const depth = clamp((R - pr.z) / (R * 2));
          const col = o.warm ? RGB.coral : RGB.violetSoft;
          ctx.fillStyle = withAlpha(col, (0.25 + depth * 0.7) * fade);
          ctx.beginPath();
          ctx.arc(pr.x, pr.y, (1.6 + depth * 1.8) * pr.scale * 1.1, 0, Math.PI * 2);
          ctx.fill();

          const glowR = 22 * pr.scale * (0.5 + depth);
          const g = ctx.createRadialGradient(pr.x, pr.y, 0, pr.x, pr.y, glowR);
          g.addColorStop(0, withAlpha(col, 0.28 * depth * fade));
          g.addColorStop(1, withAlpha(col, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(pr.x, pr.y, glowR, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      /* ── satellites on curved tethers ───────────────── */
      model.satellites.forEach((s) => {
        const d = unit * s.dist * (1 + wave(t * 0.28, s.seed) * 0.12);
        const rotated = rotateYX({ x: s.dir.x * d, y: s.dir.y * d, z: s.dir.z * d }, ry * 0.85, rx);
        const pr = project(rotated, cx, cy, 900, camZ);
        if (!pr) return;
        const depth = clamp((d - rotated.z) / (d * 2));
        const col = s.warm ? RGB.coral : RGB.lavender;

        // Tether bows off the straight line so it reads as a trajectory, not a spoke.
        const midX = (cx + pr.x) / 2 + (pr.y - cy) * 0.14;
        const midY = (cy + pr.y) / 2 - (pr.x - cx) * 0.14;
        ctx.strokeStyle = withAlpha(col, (0.05 + depth * 0.22) * fade);
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(midX, midY, pr.x, pr.y);
        ctx.stroke();

        const rr = Math.max(0.6, s.size * pr.scale * (0.6 + depth * 0.8));
        ctx.fillStyle = withAlpha(col, (0.3 + depth * 0.65) * fade);
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, rr, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = withAlpha(col, 0.2 * depth * fade);
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, rr + 5 + Math.sin(t * 1.4 + s.seed) * 1.6, 0, Math.PI * 2);
        ctx.stroke();
      });

      ctx.globalCompositeOperation = 'source-over';
    },
    { reduced, deps: [quality] }
  );

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
