import { useMemo, useRef } from 'react';
import { useCanvas2D } from '@/hooks/useCanvas2D';
import { pointer } from '@/lib/pointer';
import { makeRandom, spherePoint, rotateYX, project, clamp, wave, lerp, mapRange } from '@/lib/math';
import { RGB, withAlpha } from '@/lib/palette';
import { INTERESTS } from './interests';

/**
 * A navigable 3D interest map.
 *
 * Node layout is a jittered Fibonacci shell so nothing clusters at the poles.
 * Scroll progress does three things at once: it expands the shell outward from a
 * single point (picking up where the hero core left off), spins it, and tilts the
 * camera — which is what makes it feel like flying through a map rather than
 * watching a turntable.
 */
export function ConstellationField({
  progressRef,
  hoverRef,
  forcedRef,
  onHoverChange,
  reduced = false,
  isMobile = false,
}) {
  const rot = useRef({ x: -0.12, y: 0 });
  const hoverAnim = useRef(new Map());
  const rectRef = useRef({ left: 0, top: 0, width: 1, height: 1 });

  const nodes = useMemo(() => {
    const rnd = makeRandom(777);
    const byId = new Map();
    const list = INTERESTS.map((it, i) => {
      const p = spherePoint(i, INTERESTS.length, 1);
      const jitter = 0.82 + rnd() * 0.4;
      const node = {
        ...it,
        dir: p,
        radius: jitter,
        seed: rnd() * 100,
        drift: 0.5 + rnd() * 0.9,
        sx: 0,
        sy: 0,
        scale: 1,
        depth: 0,
        visible: false,
      };
      byId.set(it.id, node);
      return node;
    });
    list.forEach((n) => { n.linked = (n.links || []).map((id) => byId.get(id)).filter(Boolean); });
    return list;
  }, []);

  const canvasRef = useCanvas2D(
    (ctx, env) => {
      const { w, h, t, dt, frame } = env;
      const p = progressRef?.current ?? 0;
      const cx = w / 2;
      const cy = h / 2;
      const unit = Math.min(w, h) * (isMobile ? 0.42 : 0.4);

      if (frame % 12 === 0 && ctx.canvas) {
        const r = ctx.canvas.getBoundingClientRect();
        rectRef.current = { left: r.left, top: r.top, width: r.width, height: r.height };
      }

      // 0 → 0.18 : the cloud blooms out of one point. Past that it just travels.
      const bloom = clamp(mapRange(p, 0, 0.2, 0, 1));
      const bloomEase = 1 - Math.pow(1 - bloom, 4);
      const camZ = 1750 - p * 420;

      rot.current.y += dt * 0.045;
      rot.current.x = lerp(rot.current.x, -0.12 + pointer.sy * 0.24, 1 - Math.exp(-2.6 * dt));
      const ry = rot.current.y + p * Math.PI * 1.15 + pointer.sx * 0.3;
      const rx = rot.current.x + Math.sin(p * Math.PI) * 0.22;

      /* ── project every node ─────────────────────────── */
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        const breathe = 1 + wave(t * 0.22 * n.drift, n.seed) * 0.09;
        const r = unit * n.radius * breathe * (0.06 + bloomEase * 0.94);
        const rotated = rotateYX({ x: n.dir.x * r, y: n.dir.y * r, z: n.dir.z * r }, ry, rx);
        const pr = project(rotated, cx, cy, 900, camZ);
        if (!pr) { n.visible = false; continue; }
        n.sx = pr.x;
        n.sy = pr.y;
        n.scale = pr.scale;
        n.depth = clamp((r - rotated.z) / (r * 2 || 1));
        n.z = rotated.z;
        n.visible = true;
      }

      /* ── hit test ───────────────────────────────────── */
      let hovered = null;
      if (pointer.active && !isMobile && bloomEase > 0.35) {
        const rect = rectRef.current;
        const mx = pointer.x - rect.left;
        const my = pointer.y - rect.top;
        let best = Infinity;
        for (let i = 0; i < nodes.length; i += 1) {
          const n = nodes[i];
          if (!n.visible || n.depth < 0.28) continue;
          const d = Math.hypot(n.sx - mx, n.sy - my);
          const hitR = 26 + n.weight * 22;
          if (d < hitR && d < best) { best = d; hovered = n; }
        }
      }
      // Touch devices drive focus from a timer instead of a cursor.
      if (!hovered && forcedRef?.current) {
        hovered = nodes.find((n) => n.id === forcedRef.current) || null;
      }
      const nextId = hovered?.id ?? null;
      if ((hoverRef.current?.id ?? null) !== nextId) {
        hoverRef.current = hovered ? { id: hovered.id, label: hovered.label, count: hovered.count } : null;
        onHoverChange?.(hoverRef.current);
      }

      /* ── links ──────────────────────────────────────── */
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineWidth = 0.8;
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        if (!a.visible) continue;
        for (let k = 0; k < a.linked.length; k += 1) {
          const b = a.linked[k];
          if (!b.visible) continue;
          const isActive = hovered && (hovered.id === a.id || hovered.id === b.id);
          // Links pulse in and out on their own cycle so the mesh keeps breathing.
          const pulse = 0.5 + 0.5 * Math.sin(t * 0.55 + a.seed * 0.4 + k);
          const depth = (a.depth + b.depth) / 2;
          const alpha = (isActive ? 0.55 : 0.05 + pulse * 0.14) * depth * bloomEase;
          if (alpha < 0.01) continue;
          ctx.strokeStyle = withAlpha(isActive ? RGB.coral : RGB.violetSoft, alpha);

          // Bow each link slightly; straight chords make a sphere look like a wireframe.
          const mx = (a.sx + b.sx) / 2 + (b.sy - a.sy) * 0.08;
          const my = (a.sy + b.sy) / 2 - (b.sx - a.sx) * 0.08;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.quadraticCurveTo(mx, my, b.sx, b.sy);
          ctx.stroke();

          if (isActive) {
            // Charge travelling along the active link.
            const tt = (t * 0.55 + k * 0.3) % 1;
            const it = 1 - tt;
            const px = it * it * a.sx + 2 * it * tt * mx + tt * tt * b.sx;
            const py = it * it * a.sy + 2 * it * tt * my + tt * tt * b.sy;
            ctx.fillStyle = withAlpha(RGB.ivory, 0.8 * depth);
            ctx.beginPath();
            ctx.arc(px, py, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      /* ── nodes ──────────────────────────────────────── */
      const sorted = nodes.filter((n) => n.visible).sort((a, b) => b.z - a.z);
      for (let i = 0; i < sorted.length; i += 1) {
        const n = sorted[i];
        const isHover = hovered?.id === n.id;
        const isNeighbour = hovered ? n.linked.some((l) => l.id === hovered.id) || hovered.linked.some((l) => l.id === n.id) : false;

        const prev = hoverAnim.current.get(n.id) ?? 0;
        const target = isHover ? 1 : isNeighbour ? 0.45 : 0;
        const val = lerp(prev, target, 1 - Math.exp(-9 * dt));
        hoverAnim.current.set(n.id, val);

        const dim = hovered && !isHover && !isNeighbour ? 0.28 : 1;
        const col = n.warm ? RGB.coralSoft : RGB.lavender;
        const r = (1.6 + n.weight * 3.4) * n.scale * (0.55 + n.depth * 0.7) * (1 + val * 0.7);
        const alpha = (0.12 + n.depth * 0.7) * bloomEase * dim;

        const glowR = r * (7 + val * 9);
        const g = ctx.createRadialGradient(n.sx, n.sy, 0, n.sx, n.sy, glowR);
        g.addColorStop(0, withAlpha(col, (0.16 + val * 0.4) * n.depth * bloomEase * dim));
        g.addColorStop(1, withAlpha(col, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(n.sx, n.sy, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = withAlpha(val > 0.5 ? RGB.ivory : col, alpha + val * 0.3);
        ctx.beginPath();
        ctx.arc(n.sx, n.sy, Math.max(0.6, r), 0, Math.PI * 2);
        ctx.fill();

        if (val > 0.01) {
          ctx.strokeStyle = withAlpha(RGB.coral, val * 0.6);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(n.sx, n.sy, r + 9 + val * 7 + Math.sin(t * 2.2) * 1.5, 0, Math.PI * 2);
          ctx.stroke();
        }

        /* Labels: only the near hemisphere, and only the larger interests unless
           hovered — otherwise the map turns into unreadable text soup. */
        const showLabel = n.depth > 0.62 && (n.weight > 0.78 || val > 0.02);
        if (showLabel && !reduced) {
          const labelAlpha = clamp((n.depth - 0.62) / 0.3) * (0.32 + val * 0.68) * bloomEase * dim;
          ctx.globalCompositeOperation = 'source-over';
          ctx.font = `${Math.round(9 + n.weight * 2)}px 'JetBrains Mono', monospace`;
          ctx.fillStyle = withAlpha(val > 0.4 ? RGB.ivory : RGB.ink, labelAlpha);
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(n.label.toUpperCase(), n.sx + r + 9, n.sy);
          ctx.globalCompositeOperation = 'lighter';
        }
      }

      ctx.globalCompositeOperation = 'source-over';
    },
    { reduced, deps: [isMobile] }
  );

  return (
    <canvas
      ref={canvasRef}
      className="canvas-layer const__canvas"
      aria-hidden="true"
      data-cursor="Explore"
    />
  );
}
