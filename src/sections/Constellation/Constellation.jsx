import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useIsMobile, useReducedMotion } from '@/hooks/useMediaQuery';
import { ConstellationField } from './ConstellationField';
import { INTERESTS, formatCount } from './interests';
import './Constellation.css';

export function Constellation() {
  const rootRef = useRef(null);
  const pinRef = useRef(null);
  const isMobile = useIsMobile();
  const reduced = useReducedMotion();
  const progress = useRef(reduced ? 0.45 : 0);
  const hoverRef = useRef(null);
  const forcedRef = useRef(null);
  const [readout, setReadout] = useState(null);

  const onHoverChange = useCallback((node) => setReadout(node), []);

  /* Pinned scrub — the whole section is one long camera move. */
  useIsomorphicLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;

    const ctx = gsap.context(() => {
      if (reduced) { progress.current = 0.45; return; }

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

      gsap.from('.const__ask span', {
        yPercent: 120,
        opacity: 0,
        duration: 1.3,
        stagger: 0.08,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 60%', once: true },
      });

      gsap.from(['.const__meta', '.const__copy', '.const__hint'], {
        opacity: 0,
        y: 24,
        duration: 1.1,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 55%', once: true },
      });

      // Title recedes as the map takes the stage, then returns as you leave.
      gsap.to('.const__ask', {
        scale: 0.82,
        opacity: 0.32,
        filter: 'blur(3px)',
        ease: 'none',
        scrollTrigger: { trigger: el, start: '18% top', end: '55% top', scrub: 0.7 },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reduced]);

  /* Touch devices have no hover, so the map cycles its own focus. */
  useEffect(() => {
    if (!isMobile || reduced) { forcedRef.current = null; return undefined; }
    let i = 0;
    const step = () => {
      const node = INTERESTS[i % INTERESTS.length];
      i += 1;
      forcedRef.current = node.id;
      setReadout({ id: node.id, label: node.label, count: node.count });
    };
    step();
    const id = window.setInterval(step, 3200);
    return () => { window.clearInterval(id); forcedRef.current = null; };
  }, [isMobile, reduced]);

  /* Cross-fade the centre: question out, interest in. */
  useEffect(() => {
    const ask = rootRef.current?.querySelector('.const__ask');
    const read = rootRef.current?.querySelector('.const__read');
    if (!ask || !read) return;
    gsap.to(ask, { opacity: readout ? 0 : 1, y: readout ? -14 : 0, duration: 0.5, ease: 'power3.out', overwrite: true });
    gsap.to(read, { opacity: readout ? 1 : 0, y: readout ? 0 : 14, duration: 0.55, ease: 'power3.out', overwrite: true });
  }, [readout]);

  return (
    <section className="section const" data-scene id="constellation" ref={rootRef} aria-labelledby="const-title">
      <div className="const__pin" ref={pinRef}>
        <ConstellationField
          progressRef={progress}
          hoverRef={hoverRef}
          forcedRef={forcedRef}
          onHoverChange={onHoverChange}
          reduced={reduced}
          isMobile={isMobile}
        />

        <div className="const__core">
          <div className="const__stack">
            <h2 className="const__ask" id="const-title">
              <span>What</span>
              <span>moves</span>
              <span>you?</span>
            </h2>

            <div className="const__read" aria-live="polite">
              <h3>{readout?.label ?? ''}</h3>
              <p>
                <b>{readout ? formatCount(readout.count) : ''}</b> compatible connections
              </p>
            </div>
          </div>
        </div>

        <p className="micro const__meta">
          <em aria-hidden="true" />
          02 — The constellation
        </p>

        <div className="const__copy">
          <p>
            Every point is something people care about. The lines are the quiet
            affinities between them — the reason a person who loves rain so often
            loves driving at 2am.
          </p>
        </div>

        <p className="micro const__hint">
          <i aria-hidden="true" />
          {isMobile ? 'Interests in orbit' : 'Move across the map'}
        </p>
      </div>

      {/* Non-visual equivalent of the map. */}
      <ul className="sr-only">
        {INTERESTS.map((it) => (
          <li key={it.id}>{`${it.label}: ${formatCount(it.count)} compatible connections`}</li>
        ))}
      </ul>
    </section>
  );
}
