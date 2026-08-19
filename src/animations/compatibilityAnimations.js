import { gsap, ScrollTrigger } from '@/lib/gsap';

export const FACETS = [
  { label: 'Music', value: 92 },
  { label: 'Humour', value: 88 },
  { label: 'Curiosity', value: 81 },
  { label: 'Values', value: 74 },
  { label: 'Energy', value: 93 },
  { label: 'Silence', value: 69 },
];

export const OVERALL = 84;

/**
 * Choreography for the compatibility reveal.
 *
 * Every beat is tied to the same pinned scrub as the particle simulation, so the
 * number appears exactly when the two fields have finished collapsing into one.
 */
export function createCompatibilityAnimation(container, { progressRef, pinTarget, reduced = false }) {
  const ctx = gsap.context(() => {
    if (reduced) {
      progressRef.current = 0.85;
      gsap.set(['.comp__score', '.comp__facets'], { opacity: 1 });
      gsap.set('.comp__num b', { textContent: OVERALL });
      container.querySelectorAll('.comp__facet .trace').forEach((el) => {
        el.style.strokeDasharray = 'none';
        el.style.strokeDashoffset = '0';
      });
      container.querySelectorAll('.comp__facet [data-val]').forEach((el) => {
        el.textContent = `${el.getAttribute('data-val')}%`;
      });
      return;
    }

    ScrollTrigger.create({
      trigger: container,
      start: 'top top',
      end: 'bottom bottom',
      pin: pinTarget,
      pinSpacing: false,
      anticipatePin: 1,
      onUpdate: (self) => { progressRef.current = self.progress; },
      onRefresh: (self) => { progressRef.current = self.progress; },
    });

    gsap.from(['.comp__eyebrow', '.comp__who'], {
      opacity: 0,
      y: 26,
      duration: 1.1,
      stagger: 0.08,
      ease: 'expo.out',
      scrollTrigger: { trigger: container, start: 'top 60%', once: true },
    });

    /* Identities fade once the fields stop being two people. */
    gsap.to('.comp__who', {
      opacity: 0,
      filter: 'blur(6px)',
      ease: 'none',
      scrollTrigger: { trigger: container, start: '34% top', end: '52% top', scrub: 0.6 },
    });

    /* The number counts up as the simulation settles — snapped so it never shows
       a fraction, and driven by scrub so scrubbing backwards un-counts it. */
    const counter = { v: 0 };
    const numEl = container.querySelector('.comp__num b');
    gsap.to(counter, {
      v: OVERALL,
      ease: 'none',
      snap: { v: 1 },
      onUpdate: () => { if (numEl) numEl.textContent = String(Math.round(counter.v)); },
      scrollTrigger: { trigger: container, start: '48% top', end: '68% top', scrub: 0.5 },
    });

    gsap.fromTo(
      '.comp__score',
      { opacity: 0, scale: 0.86, filter: 'blur(18px)' },
      {
        opacity: 1,
        scale: 1,
        filter: 'blur(0px)',
        ease: 'none',
        scrollTrigger: { trigger: container, start: '46% top', end: '60% top', scrub: 0.6 },
      }
    );

    /* Facet trajectories draw themselves, each with its own offset. */
    gsap.to('.comp__facets', {
      opacity: 1,
      ease: 'none',
      scrollTrigger: { trigger: container, start: '56% top', end: '64% top', scrub: 0.5 },
    });

    container.querySelectorAll('.comp__facet').forEach((row, i) => {
      const trace = row.querySelector('.trace');
      const head = row.querySelector('.head');
      const out = row.querySelector('[data-val]');
      const value = Number(out?.getAttribute('data-val') || 0);
      if (!trace) return;

      const len = trace.getTotalLength();
      gsap.set(trace, { strokeDasharray: len, strokeDashoffset: len });

      const local = { v: 0 };
      gsap.to(local, {
        v: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: () => `${58 + i * 1.6}% top`,
          end: () => `${72 + i * 1.6}% top`,
          scrub: 0.55,
        },
        onUpdate: () => {
          gsap.set(trace, { strokeDashoffset: len * (1 - local.v) });
          if (head) {
            // The SVG is stretched non-uniformly, so the travelling dot lives in the
            // DOM and is placed from the path point converted to percentages.
            const pt = trace.getPointAtLength(len * local.v);
            gsap.set(head, {
              left: `${pt.x}%`,
              top: `${(pt.y / 22) * 100}%`,
              opacity: local.v > 0.02 ? 1 : 0,
            });
          }
          if (out) out.textContent = `${Math.round(value * local.v)}%`;
        },
      });
    });

    /* Everything numeric dissolves, and the section says the opposite. */
    gsap.to(['.comp__score', '.comp__facets'], {
      opacity: 0,
      filter: 'blur(12px)',
      ease: 'none',
      scrollTrigger: { trigger: container, start: '82% top', end: '90% top', scrub: 0.6 },
    });

    gsap.fromTo(
      '.comp__closer',
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        ease: 'none',
        scrollTrigger: { trigger: container, start: '86% top', end: '95% top', scrub: 0.6 },
      }
    );
  }, container);

  return () => ctx.revert();
}
