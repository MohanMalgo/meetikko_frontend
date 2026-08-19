import { gsap } from '@/lib/gsap';

/**
 * Cinematic opening sequence.
 *
 * The order matters: darkness first, then the object asserts itself, and only
 * then does type arrive — so the object reads as the subject and the headline as
 * a caption on it, rather than the other way round.
 */
export function createHeroIntro(container, { reduced = false } = {}) {
  const ctx = gsap.context(() => {
    const chars = container.querySelectorAll('.hero__type .char');

    if (reduced) {
      gsap.set(['.hero__eyebrow', '.hero__aside', '.hero__actions', '.hero__cue', '.hero__side', '.hero__card'], {
        opacity: 1,
        clearProps: 'transform,filter',
      });
      gsap.set(chars, { yPercent: 0, opacity: 1, rotateX: 0, filter: 'none' });
      gsap.set('.hero__core', { opacity: 1, scale: 1 });
      return;
    }

    gsap.set(chars, { yPercent: 118, opacity: 0, rotateX: -55 });
    gsap.set('.hero__core', { opacity: 0, scale: 0.72 });
    gsap.set('.hero__eyebrow', { opacity: 0, x: -18 });
    gsap.set('.hero__aside', { opacity: 0, y: 26, filter: 'blur(9px)' });
    gsap.set('.hero__actions > *', { opacity: 0, y: 22 });
    gsap.set(['.hero__cue', '.hero__side'], { opacity: 0 });
    gsap.set('.hero__card', { opacity: 0, y: 34, rotateY: -12 });
    gsap.set('.hero__veil', { opacity: 0 });

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

    tl.to('.hero__core', { opacity: 1, scale: 1, duration: 2.4, ease: 'power2.out' }, 0)
      .to('.hero__veil', { opacity: 1, duration: 1.6, ease: 'none' }, 0.2)
      .to('.hero__eyebrow', { opacity: 1, x: 0, duration: 1.1 }, 0.35)
      // Characters lift out of their masks with a slight X-rotation, which is what
      // makes them read as emerging from depth rather than sliding up a wall.
      .to(chars, { yPercent: 0, opacity: 1, rotateX: 0, duration: 1.35, stagger: 0.016 }, 0.55)
      .to('.hero__aside', { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.5 }, 1.05)
      .to('.hero__actions > *', { opacity: 1, y: 0, duration: 1.1, stagger: 0.09 }, 1.25)
      .to(['.hero__cue', '.hero__side'], { opacity: 1, duration: 1.2 }, 1.5)
      .to('.hero__card', { opacity: 1, y: 0, rotateY: 0, duration: 1.4 }, 1.35);
  }, container);

  return () => ctx.revert();
}

/**
 * Exit choreography. Type recedes and blurs as the core is pushed back by the
 * canvas itself, so the hero dissolves into the next section instead of ending.
 */
export function createHeroScroll(container, { reduced = false } = {}) {
  if (reduced) return () => {};

  const ctx = gsap.context(() => {
    gsap.to('.hero__type', {
      yPercent: -26,
      scale: 0.9,
      opacity: 0,
      filter: 'blur(14px)',
      ease: 'none',
      scrollTrigger: { trigger: container, start: 'top top', end: 'bottom 30%', scrub: 0.6 },
    });

    gsap.to(['.hero__eyebrow', '.hero__band', '.hero__card'], {
      yPercent: -60,
      opacity: 0,
      ease: 'none',
      scrollTrigger: { trigger: container, start: 'top top', end: 'bottom 55%', scrub: 0.5 },
    });

    gsap.to('.hero__cue', {
      opacity: 0,
      ease: 'none',
      scrollTrigger: { trigger: container, start: 'top top', end: '18% top', scrub: true },
    });
  }, container);

  return () => ctx.revert();
}
