import { useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import './HowItWorks.css';

const STEPS = [
  {
    id: 'profile',
    num: '01',
    title: 'Build something worth reading',
    desc: 'A live selfie check, a few honest photos, and the handful of things you would actually talk about at 2am.',
    time: '4 minutes',
  },
  {
    id: 'signal',
    num: '02',
    title: 'Say what moves you',
    desc: 'Choose your interests and the energy you are in. That is the signal we match on — it updates as you do.',
    time: '90 seconds',
  },
  {
    id: 'talk',
    num: '03',
    title: 'Start talking, properly',
    desc: 'First message is always free. Move to voice or video the moment the conversation earns it.',
    time: 'Whenever you like',
  },
];

/** Gentle curve threading the three nodes — drawn, not decorative. */
const PATH = 'M 40 78 C 200 8, 320 8, 500 62 C 680 116, 800 116, 960 46';

export function HowItWorks() {
  const rootRef = useRef(null);
  const reduced = useReducedMotion();

  useIsomorphicLayoutEffect(() => {
    if (reduced) return undefined;

    const ctx = gsap.context(() => {
      const path = rootRef.current.querySelector('.how__path');
      if (path) {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(path, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: { trigger: rootRef.current, start: 'top 72%', end: 'bottom 78%', scrub: 0.7 },
        });
      }

      gsap.from('.how__head > *', {
        opacity: 0,
        y: 28,
        duration: 1.05,
        stagger: 0.08,
        ease: 'expo.out',
        scrollTrigger: { trigger: rootRef.current, start: 'top 80%', once: true },
      });

      gsap.from('.how__step', {
        opacity: 0,
        y: 40,
        duration: 1.1,
        stagger: 0.14,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.how__track', start: 'top 82%', once: true },
      });

      gsap.from('.how__dot', {
        scale: 0,
        duration: 0.8,
        stagger: 0.14,
        ease: 'back.out(2.2)',
        scrollTrigger: { trigger: '.how__track', start: 'top 78%', once: true },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section className="section how" id="how-it-works" ref={rootRef} aria-labelledby="how-title">
      <div className="shell">
        <div className="how__head">
          <p className="micro how__eyebrow">
            <em aria-hidden="true" />
            11 — How it works
          </p>
          <h2 className="how__title" id="how-title">
            Three steps.
            <br />
            <em>Then it is just people.</em>
          </h2>
        </div>

        <div className="how__track">
          <svg className="how__line" viewBox="0 0 1000 124" preserveAspectRatio="none" aria-hidden="true">
            <path className="how__pathGhost" d={PATH} />
            <path className="how__path" d={PATH} />
          </svg>

          <ol className="how__steps">
            {STEPS.map((s) => (
              <li className="how__step" key={s.id}>
                <span className="how__dot" aria-hidden="true"><i /></span>
                <span className="micro how__num">{s.num}</span>
                <h3 className="how__name">{s.title}</h3>
                <p className="how__desc">{s.desc}</p>
                <p className="micro how__time">{s.time}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
