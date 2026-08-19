import { useCanvas2D } from '@/hooks/useCanvas2D';
import { clamp, wave } from '@/lib/math';
import { RGB, withAlpha, mixRGB } from '@/lib/palette';

/**
 * The thread underneath the conversation.
 *
 * One filament running the width of the scene, gaining amplitude and warmth as
 * the exchange progresses — and it is already behaving like a waveform by the
 * end, which is what the next section turns into.
 */
export function ConversationTrail({ progressRef, reduced = false }) {
  const canvasRef = useCanvas2D(
    (ctx, env) => {
      const { w, h, t } = env;
      const p = clamp(progressRef?.current ?? 0);
      const cy = h * 0.5;
      const steps = Math.max(48, Math.round(w / 14));
      const energy = 0.25 + p * 0.75;

      ctx.globalCompositeOperation = 'lighter';

      for (let layer = 0; layer < 3; layer += 1) {
        const amp = h * (0.05 + layer * 0.035) * energy;
        const speed = 0.35 + layer * 0.22;
        const col = mixRGB(RGB.violetSoft, RGB.coral, clamp(p * 1.1 - layer * 0.15));

        ctx.beginPath();
        for (let i = 0; i <= steps; i += 1) {
          const x = (i / steps) * w;
          const phase = (i / steps) * 6.5 + t * speed + layer * 1.7;
          const envAmp = Math.sin((i / steps) * Math.PI); // fade to nothing at both edges
          const y = cy + wave(phase, layer * 3.1) * amp * envAmp;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = withAlpha(col, (0.16 - layer * 0.04) * energy);
        ctx.lineWidth = 1.1 - layer * 0.25;
        ctx.stroke();
      }

      // Pulses running the thread — one per exchange already delivered.
      const pulses = 3 + Math.floor(p * 4);
      for (let k = 0; k < pulses; k += 1) {
        const tt = ((t * 0.16 + k / pulses) % 1);
        const x = tt * w;
        const envAmp = Math.sin(tt * Math.PI);
        const y = cy + wave(tt * 6.5 + t * 0.35, 0) * h * 0.05 * energy * envAmp;
        const r = 26 * envAmp;
        const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, r));
        g.addColorStop(0, withAlpha(RGB.ivory, 0.32 * envAmp * energy));
        g.addColorStop(1, withAlpha(RGB.violet, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1, r), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'source-over';
    },
    { reduced }
  );

  return <canvas ref={canvasRef} className="canvas-layer conv__trail" aria-hidden="true" />;
}
