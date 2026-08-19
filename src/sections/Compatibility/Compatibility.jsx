import { useRef } from 'react';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useIsMobile, useReducedMotion } from '@/hooks/useMediaQuery';
import { CompatibilityField } from './CompatibilityField';
import { createCompatibilityAnimation, FACETS } from '@/animations/compatibilityAnimations';
import './Compatibility.css';

/** Trajectory path: a rising curve whose peak encodes the facet value. */
function facetPath(value) {
  const y = (v) => 20 - (v / 100) * 18;
  return `M 0 20 C 26 ${y(value * 0.25)}, 52 ${y(value * 1.12)}, 100 ${y(value)}`;
}

export function Compatibility() {
  const rootRef = useRef(null);
  const pinRef = useRef(null);
  const isMobile = useIsMobile();
  const reduced = useReducedMotion();
  const progress = useRef(reduced ? 0.85 : 0);

  useIsomorphicLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    return createCompatibilityAnimation(el, {
      progressRef: progress,
      pinTarget: pinRef.current,
      reduced,
    });
  }, [reduced]);

  return (
    <section className="section comp" data-scene id="compatibility" ref={rootRef} aria-labelledby="comp-title">
      <div className="comp__pin" ref={pinRef}>
        <CompatibilityField progressRef={progress} reduced={reduced} isMobile={isMobile} />

        <p className="micro comp__eyebrow">
          <em aria-hidden="true" />
          05 — The compatibility engine
        </p>

        <div className="comp__labels" aria-hidden="true">
          <div className="comp__who comp__who--a">
            <span>Person A</span>
            <strong>Reads at 1am</strong>
          </div>
          <div className="comp__who comp__who--b">
            <span>Person B</span>
            <strong>Drives at 1am</strong>
          </div>
        </div>

        <div className="comp__score">
          <div>
            <p className="comp__num" aria-hidden="true">
              <b>0</b>
              <i>%</i>
            </p>
            <p className="micro comp__scoreLabel">Resonance</p>
          </div>
        </div>

        <h2 className="sr-only" id="comp-title">
          {`Compatibility: ${FACETS.map((f) => `${f.label} ${f.value} percent`).join(', ')}`}
        </h2>

        <div className="comp__facets">
          {FACETS.map((f) => (
            <div className="comp__facet" key={f.label}>
              <span>{f.label}</span>
              <span className="comp__trace">
                <svg viewBox="0 0 100 22" preserveAspectRatio="none" aria-hidden="true">
                  <path className="track" d="M 0 20 L 100 20" vectorEffect="non-scaling-stroke" />
                  <path
                    className="trace"
                    d={facetPath(f.value)}
                    vectorEffect="non-scaling-stroke"
                    stroke={f.value > 85 ? 'var(--coral)' : 'var(--violet-soft)'}
                  />
                </svg>
                <i className="head" aria-hidden="true" />
              </span>
              <span data-val={f.value}>0%</span>
            </div>
          ))}
        </div>

        <div className="comp__closer">
          <h2>
            Compatibility
            <br />
            isn&rsquo;t a number
            <em>it&rsquo;s a feeling you can measure the edges of</em>
          </h2>
        </div>
      </div>
    </section>
  );
}
