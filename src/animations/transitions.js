import { gsap } from '@/lib/gsap';

/**
 * Section seams.
 *
 * Every section owns its own canvas, so the joins are where the illusion of one
 * continuous scene is won or lost. Each pinned section fades its whole visual
 * layer in and out across the boundary, which means two neighbouring scenes are
 * briefly superimposed instead of cutting.
 */
export function createSectionTransitions(scope, { reduced = false } = {}) {
  if (reduced) return () => {};

  const ctx = gsap.context(() => {
    const sections = gsap.utils.toArray('[data-scene]');

    sections.forEach((section) => {
      const layer = section.querySelector('canvas');
      if (!layer) return;

      // Fade the scene up as the section arrives...
      gsap.fromTo(
        layer,
        { opacity: 0 },
        {
          opacity: 1,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top bottom', end: 'top 40%', scrub: 0.5 },
        }
      );

      // ...and back down as the next one takes over.
      gsap.to(layer, {
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'bottom 75%', end: 'bottom top', scrub: 0.5 },
      });
    });
  }, scope);

  return () => ctx.revert();
}
