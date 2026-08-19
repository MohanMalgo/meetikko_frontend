import { useRef, useState } from 'react';
import { gsap } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { makeRandom } from '@/lib/math';
import './Preloader.css';

const BRAND = 'MEETIKKO';

/** Radial burst: one point at the centre that becomes a network. */
function buildNodes(count) {
  const rnd = makeRandom(90210);
  return Array.from({ length: count }, (_, i) => {
    const ring = i < 6 ? 0 : i < 18 ? 1 : 2;
    const angle = rnd() * Math.PI * 2;
    const radius = [0.13, 0.29, 0.46][ring] * (0.7 + rnd() * 0.6);
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius * 0.72,
      born: 0.06 + (i / count) * 0.62 + rnd() * 0.06,
      r: 1 + rnd() * 1.6,
      warm: rnd() > 0.72,
    };
  });
}

export function Preloader({ onComplete }) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const barRef = useRef(null);
  const countRef = useRef(null);
  const progress = useRef({ v: 0 });
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);

  useIsomorphicLayoutEffect(() => {
    if (done) return undefined;

    if (reduced) {
      // No cinematic build — hand control to the page immediately.
      const id = window.setTimeout(() => { onComplete?.(); setDone(true); }, 120);
      return () => window.clearTimeout(id);
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const nodes = buildNodes(34);
    let raf = 0;
    let dpr = 1;
    let w = 0;
    let h = 0;

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    };
    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      const p = progress.current.v;
      const cx = w / 2;
      const cy = h / 2;
      const spread = Math.min(w, h) * 1.05;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const live = nodes
        .map((n) => {
          const age = (p - n.born) / 0.34;
          if (age <= 0) return null;
          const e = Math.min(1, age);
          const ease = 1 - Math.pow(1 - e, 3);
          return { ...n, sx: cx + n.x * spread * ease, sy: cy + n.y * spread * ease, a: ease };
        })
        .filter(Boolean);

      // Connections form only once both endpoints have travelled outward.
      ctx.lineWidth = 0.7;
      for (let i = 0; i < live.length; i += 1) {
        for (let j = i + 1; j < live.length; j += 1) {
          const dx = live[i].sx - live[j].sx;
          const dy = live[i].sy - live[j].sy;
          const d = Math.hypot(dx, dy);
          const reach = spread * 0.23;
          if (d > reach) continue;
          const a = (1 - d / reach) * 0.34 * live[i].a * live[j].a;
          ctx.strokeStyle = `rgba(178,141,255,${a})`;
          ctx.beginPath();
          ctx.moveTo(live[i].sx, live[i].sy);
          ctx.lineTo(live[j].sx, live[j].sy);
          ctx.stroke();
        }
      }

      live.forEach((n) => {
        const col = n.warm ? '255,165,147' : '201,194,232';
        ctx.fillStyle = `rgba(${col},${0.85 * n.a})`;
        ctx.beginPath();
        ctx.arc(n.sx, n.sy, n.r * (0.5 + n.a * 0.5), 0, Math.PI * 2);
        ctx.fill();
      });

      // The origin point — the "signal" the whole site opens on.
      const coreR = 2 + Math.min(1, p * 4) * 4;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 7);
      g.addColorStop(0, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.25, 'rgba(178,141,255,0.5)');
      g.addColorStop(1, 'rgba(139,108,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 7, 0, Math.PI * 2);
      ctx.fill();

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    const ctxGsap = gsap.context(() => {
      const letters = rootRef.current.querySelectorAll('.pre__word span');
      gsap.set(letters, { yPercent: 130, opacity: 0 });

      const tl = gsap.timeline({
        defaults: { ease: 'expo.out' },
        onComplete: () => { onComplete?.(); setDone(true); },
      });

      tl.to(progress.current, { v: 1, duration: 1.55, ease: 'power2.inOut' }, 0)
        .to(barRef.current, { scaleX: 1, duration: 1.55, ease: 'power2.inOut' }, 0)
        .to('.pre__meta', { opacity: 1, duration: 0.5 }, 0.15)
        .to(letters, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.045 }, 0.5)
        .to('.pre__meta', { opacity: 0, duration: 0.4, ease: 'power2.in' }, 1.5)
        .to('.pre__word', { opacity: 0, filter: 'blur(6px)', duration: 0.5, ease: 'power2.in' }, 1.6)
        .to(rootRef.current, { opacity: 0, duration: 0.6, ease: 'power2.inOut' }, 1.65)
        .set(rootRef.current, { pointerEvents: 'none' });

      // Numeric counter, snapped so it never renders a fractional percentage.
      gsap.to(progress.current, {
        v: 1,
        duration: 1.55,
        ease: 'power2.inOut',
        onUpdate: () => {
          if (countRef.current) {
            countRef.current.textContent = String(Math.round(progress.current.v * 100)).padStart(2, '0');
          }
        },
      });
    }, rootRef);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      ctxGsap.revert();
    };
  }, [reduced, onComplete, done]);

  if (done) return null;

  return (
    <div className="pre" ref={rootRef} role="status" aria-live="polite" aria-label="Loading MEETIKKO">
      <canvas className="pre__canvas" ref={canvasRef} aria-hidden="true" />
      <div className="pre__inner">
        <p className="pre__word" aria-hidden="true">
          {Array.from(BRAND).map((c, i) => (
            <span key={i}>{c}</span>
          ))}
        </p>
        <div className="pre__meta micro">
          <span>Establishing signal</span>
          <span className="pre__bar"><i ref={barRef} /></span>
          <span className="pre__count" ref={countRef}>00</span>
        </div>
      </div>
    </div>
  );
}
