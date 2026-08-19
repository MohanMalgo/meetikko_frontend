import { useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useIsMobile, useReducedMotion } from '@/hooks/useMediaQuery';
import { PortalScene } from './PortalScene';
import './Communication.css';

const MODES = [
  { id: 'message', label: 'Message', caption: 'Words are the first room you meet in.' },
  { id: 'voice', label: 'Voice', caption: 'Then you hear where they put the pauses.' },
  { id: 'video', label: 'Video', caption: 'Then you see them look away and think.' },
  { id: 'presence', label: 'Presence', caption: 'And the distance quietly stops mattering.' },
];

export function Communication() {
  const rootRef = useRef(null);
  const pinRef = useRef(null);
  const isMobile = useIsMobile();
  const reduced = useReducedMotion();
  const progress = useRef(reduced ? 0.9 : 0);
  const [mode, setMode] = useState(0);

  useIsomorphicLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;

    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray('.comm__mode');
      const captions = gsap.utils.toArray('.comm__caption p');

      if (reduced) {
        progress.current = 0.9;
        gsap.set([words[0], captions[0]], { opacity: 1 });
        return;
      }

      gsap.set(words, { opacity: 0, scale: 1.3, filter: 'blur(14px)' });
      gsap.set(captions, { opacity: 0, y: 16 });
      gsap.set([words[0], captions[0]], { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' });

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

      const step = 1 / MODES.length;
      MODES.forEach((_, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: () => `top+=${i * step * 100}% top`,
          end: () => `top+=${(i + 1) * step * 100}% top`,
          onToggle: (self) => {
            if (!self.isActive) return;
            setMode(i);
            words.forEach((wEl, j) => {
              gsap.to(wEl, {
                opacity: j === i ? 1 : 0,
                scale: j === i ? 1 : j < i ? 0.72 : 1.3,
                filter: j === i ? 'blur(0px)' : 'blur(14px)',
                duration: 0.8,
                ease: 'expo.out',
                overwrite: true,
              });
            });
            captions.forEach((cEl, j) => {
              gsap.to(cEl, {
                opacity: j === i ? 1 : 0,
                y: j === i ? 0 : j < i ? -14 : 16,
                duration: 0.7,
                ease: 'expo.out',
                overwrite: true,
              });
            });
          },
        });
      });

      // The camera frame only exists while video is the active mode.
      gsap.to('.comm__frame', {
        opacity: 1,
        ease: 'none',
        scrollTrigger: { trigger: el, start: '46% top', end: '56% top', scrub: 0.5 },
      });
      gsap.to('.comm__frame', {
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: el, start: '76% top', end: '88% top', scrub: 0.5 },
      });

      gsap.from(['.comm__eyebrow', '.comm__rail'], {
        opacity: 0,
        y: 24,
        duration: 1.1,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 60%', once: true },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section className="section comm" data-scene id="communication" ref={rootRef} aria-labelledby="comm-title">
      <div className="comm__pin" ref={pinRef}>
        <PortalScene progressRef={progress} reduced={reduced} isMobile={isMobile} />

        <p className="micro comm__eyebrow">
          <em aria-hidden="true" />
          07 — Closing the distance
        </p>

        <h2 className="sr-only" id="comm-title">From message to presence</h2>

        <div className="comm__frame" aria-hidden="true">
          <i /><i /><i /><i />
          <span className="comm__rec"><b />Live</span>
        </div>

        <div className="comm__modes" aria-hidden="true">
          <div className="comm__modeStack">
            {MODES.map((m) => (
              <span className="comm__mode" key={m.id}>{m.label}</span>
            ))}
          </div>
        </div>

        <div className="comm__caption" aria-hidden="true">
          {MODES.map((m) => (
            <p key={m.id}>{m.caption}</p>
          ))}
        </div>

        <ul className="comm__rail" aria-hidden="true">
          {MODES.map((m, i) => (
            <li key={m.id} data-on={i === mode}>
              <i />
              {m.label}
            </li>
          ))}
        </ul>
      </div>

      <ul className="sr-only">
        {MODES.map((m) => (
          <li key={m.id}>{`${m.label}: ${m.caption}`}</li>
        ))}
      </ul>
    </section>
  );
}
