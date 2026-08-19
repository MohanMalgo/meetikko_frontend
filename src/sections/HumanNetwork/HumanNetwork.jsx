import { useRef } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useIsMobile, useReducedMotion } from '@/hooks/useMediaQuery';
import { NetworkSphere } from './NetworkSphere';
import './HumanNetwork.css';

export function HumanNetwork() {
  const rootRef = useRef(null);
  const pinRef = useRef(null);
  const isMobile = useIsMobile();
  const reduced = useReducedMotion();
  const progress = useRef(reduced ? 0.8 : 0);

  useIsomorphicLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;

    const ctx = gsap.context(() => {
      if (reduced) { progress.current = 0.8; return; }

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

      gsap.from('.net__type h2 > span, .net__type h2 > em', {
        yPercent: 110,
        opacity: 0,
        duration: 1.3,
        stagger: 0.09,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 55%', once: true },
      });

      // The headline steps aside once the network is large enough to speak for itself.
      gsap.to('.net__type', {
        opacity: 0.12,
        scale: 0.94,
        filter: 'blur(4px)',
        ease: 'none',
        scrollTrigger: { trigger: el, start: '55% top', end: '85% top', scrub: 0.7 },
      });

      const counter = { v: 0 };
      const out = el.querySelector('[data-reach]');
      gsap.to(counter, {
        v: 1,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
        onUpdate: () => {
          if (out) out.textContent = Math.round(counter.v * 1_284_000).toLocaleString('en-US');
        },
      });

      gsap.from(['.net__eyebrow', '.net__stat', '.net__note'], {
        opacity: 0,
        y: 24,
        duration: 1.1,
        stagger: 0.09,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 60%', once: true },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section className="section net" data-scene id="network" ref={rootRef} aria-labelledby="net-title">
      <div className="net__pin" ref={pinRef}>
        <NetworkSphere progressRef={progress} reduced={reduced} isMobile={isMobile} />

        <p className="micro net__eyebrow">
          <em aria-hidden="true" />
          14 — Your world gets bigger
        </p>

        <div className="net__type">
          <h2 id="net-title">
            <span>One connection</span>
            <span>can change</span>
            <em>your entire world</em>
          </h2>
        </div>

        <div className="net__stat">
          <p className="micro">People within reach of one introduction</p>
          <b data-reach>0</b>
        </div>

        <div className="net__note">
          <p>
            A friend of a friend of a stranger is still only three moves away.
            The network was always there — it just needed one honest signal.
          </p>
        </div>
      </div>
    </section>
  );
}
