import { useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useIsMobile, useReducedMotion } from '@/hooks/useMediaQuery';
import { PersonalitySculpture } from './PersonalitySculpture';
import { TRAITS } from './traits';
import './Personality.css';

export function Personality() {
  const rootRef = useRef(null);
  const pinRef = useRef(null);
  const isMobile = useIsMobile();
  const reduced = useReducedMotion();
  const progress = useRef(reduced ? 0.2 : 0);
  const [activeTrait, setActiveTrait] = useState(0);

  useIsomorphicLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;

    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray('.pers__word span');
      const lines = gsap.utils.toArray('.pers__line p');

      if (reduced) {
        progress.current = 0.2;
        gsap.set([words[0], lines[0]], { opacity: 1 });
        return;
      }

      gsap.set(words, { opacity: 0, yPercent: 60, filter: 'blur(10px)' });
      gsap.set(lines, { opacity: 0, y: 22 });
      gsap.set([words[0], lines[0]], { opacity: 1, yPercent: 0, y: 0, filter: 'blur(0px)' });

      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        pin: pinRef.current,
        pinSpacing: false,
        anticipatePin: 1,
        onUpdate: (self) => { progress.current = self.progress; },
        onRefresh: (self) => { progress.current = self.progress; },
      });

      /* One trigger per trait window. The word swap is deliberately snappier than
         the geometry morph, so language leads and form follows. */
      const step = 1 / TRAITS.length;
      TRAITS.forEach((_, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: () => `top+=${i * step * 100}% top`,
          end: () => `top+=${(i + 1) * step * 100}% top`,
          onToggle: (self) => {
            if (!self.isActive) return;
            setActiveTrait(i);
            words.forEach((wEl, j) => {
              gsap.to(wEl, {
                opacity: j === i ? 1 : 0,
                yPercent: j === i ? 0 : j < i ? -55 : 60,
                filter: j === i ? 'blur(0px)' : 'blur(9px)',
                duration: 0.75,
                ease: 'expo.out',
                overwrite: true,
              });
            });
            lines.forEach((lEl, j) => {
              gsap.to(lEl, {
                opacity: j === i ? 1 : 0,
                y: j === i ? 0 : j < i ? -18 : 22,
                duration: 0.7,
                ease: 'expo.out',
                overwrite: true,
              });
            });
          },
        });
      });

      gsap.from('.pers__thesis', {
        opacity: 0,
        y: 30,
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 45%', once: true },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section className="section pers" data-scene id="personality" ref={rootRef} aria-labelledby="pers-title">
      <div className="pers__pin" ref={pinRef}>
        <div className="pers__stage" aria-hidden="true">
          <PersonalitySculpture progressRef={progress} reduced={reduced} isMobile={isMobile} />
        </div>

        <div className="shell pers__grid">
          <p className="micro pers__eyebrow">
            <em aria-hidden="true" />
            04 — Who you actually are
          </p>

          <h2 className="sr-only" id="pers-title">A person is not a profile</h2>

          <div className="pers__word" aria-hidden="true">
            {TRAITS.map((tr) => (
              <span key={tr.id}>{tr.label}</span>
            ))}
          </div>

          <div className="pers__line" aria-hidden="true">
            {TRAITS.map((tr) => (
              <p key={tr.id}>{tr.line}</p>
            ))}
          </div>
        </div>

        <ul className="pers__rail" aria-hidden="true">
          {TRAITS.map((tr, i) => (
            <li key={tr.id} data-on={i === activeTrait}>
              <i />
              {tr.label}
            </li>
          ))}
        </ul>

        <div className="shell pers__thesis">
          <p>
            No single word holds a person. Meetikko keeps the whole shape —
            <b> the contradictions included</b> — and matches on the shape, not the caption.
          </p>
        </div>
      </div>

      <ul className="sr-only">
        {TRAITS.map((tr) => (
          <li key={tr.id}>{`${tr.label}: ${tr.line}`}</li>
        ))}
      </ul>
    </section>
  );
}
