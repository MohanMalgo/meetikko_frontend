import { useRef } from 'react';
import { useCanvas2D } from '@/hooks/useCanvas2D';
import { pointer } from '@/lib/pointer';
import { clamp, mapRange, smoothstep, wave, makeRandom } from '@/lib/math';
import { RGB, withAlpha, mixRGB } from '@/lib/palette';

const BARS = 116;

/** Synthetic speech envelope: syllable-rate bursts with breath gaps between. */
function voiceEnvelope(t) {
  const syllable = Math.max(0, Math.sin(t * 7.4) * 0.5 + 0.5) ** 1.6;
  const phrase = Math.max(0, Math.sin(t * 0.42 - 0.6) * 0.5 + 0.5) ** 0.7;
  const jitter = 0.65 + wave(t * 3.1, 4) * 0.35;
  return clamp(syllable * phrase * jitter * 1.5);
}

/**
 * The portal. One circular window that changes what it is four times:
 * text pulses → a voice → a face → presence. Everything is drawn in a single
 * clipped circle so the modes cross-fade in place instead of swapping scenes.
 */
export function PortalScene({ progressRef, reduced = false, isMobile = false }) {
  const dust = useRef(null);

  const canvasRef = useCanvas2D(
    (ctx, env) => {
      const { w, h, t } = env;
      const p = clamp(progressRef?.current ?? 0);
      const cx = w / 2 + pointer.sx * 16;
      const cy = h / 2 + pointer.sy * 12;
      const R = Math.min(w, h) * (isMobile ? 0.36 : 0.33);

      if (!dust.current) {
        const rnd = makeRandom(3311);
        dust.current = Array.from({ length: isMobile ? 40 : 80 }, () => ({
          a: rnd() * Math.PI * 2,
          r: rnd(),
          sp: 0.05 + rnd() * 0.22,
          sz: 0.4 + rnd() * 1.3,
          seed: rnd() * 100,
        }));
      }

      /* ── mode weights ──────────────────────────────── */
      const wMessage = 1 - smoothstep(mapRange(p, 0.08, 0.3, 0, 1));
      const wVoice = smoothstep(mapRange(p, 0.14, 0.34, 0, 1)) * (1 - smoothstep(mapRange(p, 0.4, 0.58, 0, 1)) * 0.55);
      const wVideo = smoothstep(mapRange(p, 0.44, 0.64, 0, 1));
      const wPresence = smoothstep(mapRange(p, 0.72, 0.94, 0, 1));

      const env0 = voiceEnvelope(t) * (0.35 + wVoice * 0.85);

      /* ── interior ──────────────────────────────────── */
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      const bg = ctx.createRadialGradient(cx, cy - R * 0.2, 0, cx, cy, R);
      bg.addColorStop(0, withAlpha(mixRGB(RGB.abyss, RGB.magenta, wPresence * 0.6), 0.3));
      bg.addColorStop(0.55, 'rgba(6,7,14,0.85)');
      bg.addColorStop(1, 'rgba(3,3,6,0.96)');
      ctx.fillStyle = bg;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      ctx.globalCompositeOperation = 'lighter';

      /* Two silhouettes — abstract, never faces. They close the gap as presence rises. */
      if (wVideo > 0.01) {
        const gap = (1 - wPresence) * R * 0.46 + R * 0.16;
        [-1, 1].forEach((side) => {
          const sx = cx + side * gap;
          const sy = cy + R * 0.16 + Math.sin(t * 0.6 + side) * R * 0.012;
          const col = side < 0 ? RGB.violetSoft : RGB.coralSoft;
          const alpha = wVideo * (0.5 + wPresence * 0.4);

          const g = ctx.createRadialGradient(sx, sy - R * 0.22, 0, sx, sy, R * 0.72);
          g.addColorStop(0, withAlpha(col, 0.24 * alpha));
          g.addColorStop(1, withAlpha(col, 0));
          ctx.fillStyle = g;
          ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

          // head
          ctx.fillStyle = withAlpha(col, 0.2 * alpha);
          ctx.beginPath();
          ctx.ellipse(sx, sy - R * 0.3, R * 0.17, R * 0.21, 0, 0, Math.PI * 2);
          ctx.fill();
          // shoulders
          ctx.beginPath();
          ctx.ellipse(sx, sy + R * 0.36, R * 0.36, R * 0.3, 0, Math.PI, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = withAlpha(col, 0.34 * alpha);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(sx, sy - R * 0.3, R * 0.17, R * 0.21, 0, 0, Math.PI * 2);
          ctx.stroke();
        });
      }

      /* Scanlines while the video mode is establishing. */
      const scan = wVideo * (1 - wPresence * 0.8);
      if (scan > 0.02) {
        ctx.strokeStyle = withAlpha(RGB.lavender, 0.035 * scan);
        ctx.lineWidth = 1;
        for (let y = -R; y < R; y += 4) {
          ctx.beginPath();
          ctx.moveTo(cx - R, cy + y);
          ctx.lineTo(cx + R, cy + y);
          ctx.stroke();
        }
        const sweepY = cy - R + ((t * 0.35) % 1) * R * 2;
        const sg = ctx.createLinearGradient(0, sweepY - 40, 0, sweepY + 40);
        sg.addColorStop(0, withAlpha(RGB.coral, 0));
        sg.addColorStop(0.5, withAlpha(RGB.coral, 0.12 * scan));
        sg.addColorStop(1, withAlpha(RGB.coral, 0));
        ctx.fillStyle = sg;
        ctx.fillRect(cx - R, sweepY - 40, R * 2, 80);
      }

      /* Interior dust — presence is never perfectly clean. */
      dust.current.forEach((d) => {
        const a = d.a + t * d.sp;
        const rr = (0.2 + d.r * 0.78) * R * (1 + wave(t * 0.3, d.seed) * 0.06);
        const x = cx + Math.cos(a) * rr;
        const y = cy + Math.sin(a) * rr * 0.92;
        ctx.fillStyle = withAlpha(RGB.lavender, 0.1 + d.r * 0.24);
        ctx.beginPath();
        ctx.arc(x, y, d.sz, 0, Math.PI * 2);
        ctx.fill();
      });

      /* Message mode: discrete pulses rising from the base of the portal. */
      if (wMessage > 0.02) {
        for (let k = 0; k < 5; k += 1) {
          const tt = ((t * 0.24 + k * 0.2) % 1);
          const y = cy + R * 0.75 - tt * R * 1.5;
          const alpha = wMessage * Math.sin(tt * Math.PI) * 0.6;
          const x = cx + Math.sin(k * 2.1 + t * 0.4) * R * 0.3;
          ctx.fillStyle = withAlpha(RGB.violetSoft, alpha);
          ctx.beginPath();
          if (typeof ctx.roundRect === 'function') ctx.roundRect(x - 14, y - 4, 28, 8, 4);
          else ctx.rect(x - 14, y - 4, 28, 8);
          ctx.fill();
        }
      }

      /* Centre waveform — the literal signal. */
      if (wVoice > 0.02 || wPresence > 0.02) {
        const amp = R * 0.3 * env0 * (wVoice + wPresence * 0.5);
        ctx.strokeStyle = withAlpha(mixRGB(RGB.violetSoft, RGB.coral, wPresence), 0.5 * (wVoice + wPresence * 0.5));
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        const N = 90;
        for (let i = 0; i <= N; i += 1) {
          const x = cx - R * 0.86 + (i / N) * R * 1.72;
          const envAmp = Math.sin((i / N) * Math.PI);
          const y = cy + wave((i / N) * 9 + t * 3.4, 2) * amp * envAmp;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      ctx.restore();

      /* ── rim: radial spectrum ──────────────────────── */
      ctx.globalCompositeOperation = 'lighter';
      const barCount = isMobile ? 72 : BARS;
      for (let i = 0; i < barCount; i += 1) {
        const a = (i / barCount) * Math.PI * 2 - Math.PI / 2 + t * 0.06;
        // Per-bin magnitude: three detuned oscillators so it never loops visibly.
        const bin =
          (0.5 + 0.5 * Math.sin(i * 0.42 + t * 5.1)) * 0.55 +
          (0.5 + 0.5 * Math.sin(i * 0.17 - t * 3.3)) * 0.3 +
          (0.5 + 0.5 * Math.sin(i * 0.93 + t * 8.2)) * 0.15;
        const mag = bin * env0 * (0.3 + wVoice * 0.9 + wPresence * 0.5);
        const inner = R * 1.03;
        const outer = inner + mag * R * 0.2 + 1.5;
        const col = mixRGB(RGB.violetSoft, RGB.coral, clamp(mag * 1.2));
        ctx.strokeStyle = withAlpha(col, 0.16 + mag * 0.7);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
        ctx.stroke();
      }

      /* Rim rings + travelling arc. */
      ctx.strokeStyle = withAlpha(RGB.ivory, 0.24);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = withAlpha(RGB.coral, 0.5);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.005, t * 0.5, t * 0.5 + 0.7 + wPresence * 1.4);
      ctx.stroke();

      ctx.strokeStyle = withAlpha(RGB.violetSoft, 0.24);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.28, -t * 0.28, -t * 0.28 + 1.9);
      ctx.stroke();

      /* Outer halo grows as presence lands. */
      const halo = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * (1.7 + wPresence * 0.8));
      halo.addColorStop(0, withAlpha(mixRGB(RGB.violet, RGB.coral, wPresence), 0.14 + wPresence * 0.14));
      halo.addColorStop(1, withAlpha(RGB.abyss, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * (1.7 + wPresence * 0.8), 0, Math.PI * 2);
      ctx.fill();

      ctx.globalCompositeOperation = 'source-over';
    },
    { reduced, deps: [isMobile] }
  );

  return <canvas ref={canvasRef} className="canvas-layer" aria-hidden="true" />;
}
