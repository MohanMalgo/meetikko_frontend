import { useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useIsMobile, useReducedMotion } from '@/hooks/useMediaQuery';
import { ShieldScene } from './ShieldScene';
import './Trust.css';

const PILLARS = [
  { id: 'identity', label: 'Identity', note: 'One person, one presence.' },
  { id: 'privacy', label: 'Privacy', note: 'Your data is not the product.' },
  { id: 'verification', label: 'Verification', note: 'A living check, not a badge.' },
  { id: 'safety', label: 'Safety', note: 'Leaving is as easy as arriving.' },
];

const STATES = ['Unknown', 'Verified', 'Trusted'];

export function Trust() {
  const rootRef = useRef(null);
  const pinRef = useRef(null);
  const isMobile = useIsMobile();
  const reduced = useReducedMotion();
  const progress = useRef(reduced ? 0.95 : 0);
  const [state, setState] = useState(reduced ? 2 : 0);

  useIsomorphicLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;

    const ctx = gsap.context(() => {
      if (reduced) { progress.current = 0.95; gsap.set('.trust__pillars li', { opacity: 1 }); setState(2); return; }

      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        pin: pinRef.current,
        pinSpacing: false,
        anticipatePin: 1,
        onUpdate: (self) => {
          progress.current = self.progress;
          const next = self.progress < 0.42 ? 0 : self.progress < 0.76 ? 1 : 2;
          setState((prev) => (prev === next ? prev : next));
        },
        onRefresh: (self) => { progress.current = self.progress; },
      });

      // Pillars light up one at a time as the scan passes their level.
      gsap.fromTo(
        '.trust__pillars li',
        { opacity: 0, y: 18, filter: 'blur(8px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          stagger: 0.35,
          ease: 'none',
          scrollTrigger: { trigger: el, start: '38% top', end: '80% top', scrub: 0.7 },
        }
      );

      gsap.from(['.trust__eyebrow', '.trust__title', '.trust__copy', '.trust__states'], {
        opacity: 0,
        y: 26,
        duration: 1.15,
        stagger: 0.09,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 62%', once: true },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section className="section trust" data-scene id="trust" ref={rootRef} aria-labelledby="trust-title">
      <div className="trust__pin" ref={pinRef}>
        <ShieldScene progressRef={progress} reduced={reduced} isMobile={isMobile} />

        <p className="micro trust__eyebrow">
          <em aria-hidden="true" />
          09 — Why this feels safe
        </p>

        <div className="trust__title">
          <h2 id="trust-title">
            Built to be
            <em>left safely</em>
          </h2>
        </div>

        <div className="trust__pillars">
          <ul>
            {PILLARS.map((p) => (
              <li key={p.id}>
                {p.label}
                <span>{p.note}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="trust__copy">
          <p>
            Every profile is checked by a person and a signal, not a checkbox.
            <b> Nothing here is sold, scored or shared.</b> If someone crosses a
            line, they lose the room — not you.
          </p>
        </div>

        <div className="trust__states" aria-live="polite">
          {STATES.map((s, i) => (
            <span key={s} style={{ display: 'contents' }}>
              {i > 0 && <i aria-hidden="true" />}
              <b data-on={i <= state}>{s}</b>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
