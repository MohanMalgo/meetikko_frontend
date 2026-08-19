import { useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useReducedMotion, useIsTouch } from '@/hooks/useMediaQuery';
import { photo, photoSet } from '@/lib/media';
import { STORIES } from './storyFrames';
import './Stories.css';

export function Stories() {
  const rootRef = useRef(null);
  const pinRef = useRef(null);
  const trackRef = useRef(null);
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  const touch = useIsTouch();

  useIsomorphicLayoutEffect(() => {
    const el = rootRef.current;
    const track = trackRef.current;
    if (!el || !track || reduced) return undefined;

    const ctx = gsap.context(() => {
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

      /* The section's own height is derived from the track width, so the horizontal
         travel always maps 1:1 to a comfortable amount of vertical scroll. */
      const setHeight = () => { el.style.height = `${window.innerHeight + distance() * 0.85}px`; };
      setHeight();

      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: () => `+=${distance() * 0.85}`,
          pin: pinRef.current,
          pinSpacing: false,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onRefresh: setHeight,
          onUpdate: (self) => {
            gsap.set('.stories__progress i', { scaleX: self.progress });
            const next = Math.min(STORIES.length - 1, Math.floor(self.progress * STORIES.length * 1.08));
            setIndex((prev) => (prev === next ? prev : next));
          },
        },
      });

      /* Each frame parallaxes against the horizontal tween — containerAnimation is
         what lets ScrollTrigger treat horizontal travel as its own scroll axis. */
      gsap.utils.toArray('.story').forEach((card) => {
        gsap.fromTo(
          card.querySelector('.story__light'),
          { xPercent: -10, scale: 1.16 },
          {
            xPercent: 10,
            scale: 1.16,
            ease: 'none',
            scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
          }
        );
        gsap.fromTo(
          card.querySelector('.story__img'),
          { scale: 1.22, xPercent: 4 },
          {
            scale: 1.22,
            xPercent: -4,
            ease: 'none',
            scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
          }
        );
        gsap.fromTo(
          card.querySelector('.story__text'),
          { opacity: 0.25, y: 26 },
          {
            opacity: 1,
            y: 0,
            ease: 'none',
            scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 92%', end: 'left 45%', scrub: 0.6 },
          }
        );
      });

      gsap.from(['.stories__head', '.stories__progress'], {
        opacity: 0,
        y: 24,
        duration: 1.1,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 65%', once: true },
      });
    }, rootRef);

    return () => {
      ctx.revert();
      if (el) el.style.height = '';
    };
  }, [reduced]);

  /* Cursor tilt on the frames — depth without a library. */
  useIsomorphicLayoutEffect(() => {
    if (touch || reduced) return undefined;
    const cards = rootRef.current?.querySelectorAll('.story__frame');
    if (!cards?.length) return undefined;

    const cleanups = [];
    cards.forEach((card) => {
      const rx = gsap.quickTo(card, 'rotationX', { duration: 0.8, ease: 'power3.out' });
      const ry = gsap.quickTo(card, 'rotationY', { duration: 0.8, ease: 'power3.out' });
      const onMove = (e) => {
        const r = card.getBoundingClientRect();
        ry(((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * 7);
        rx(((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * -7);
      };
      const onLeave = () => { rx(0); ry(0); };
      card.addEventListener('pointermove', onMove);
      card.addEventListener('pointerleave', onLeave);
      gsap.set(card, { transformPerspective: 900 });
      cleanups.push(() => {
        card.removeEventListener('pointermove', onMove);
        card.removeEventListener('pointerleave', onLeave);
        gsap.killTweensOf(card);
      });
    });
    return () => cleanups.forEach((fn) => fn());
  }, [touch, reduced]);

  const active = STORIES[index] ?? STORIES[0];

  return (
    <section className="section stories" id="stories" ref={rootRef} aria-labelledby="stories-title">
      <div className="stories__pin" ref={pinRef}>
        <div
          className="stories__wash"
          aria-hidden="true"
          style={{ '--wash-c': active.theme.light, '--wash-x': `${20 + index * 20}%` }}
        />

        <div className="stories__head">
          <span className="micro">
            <em aria-hidden="true" />
            12 — Love stories
          </span>
          <span className="micro stories__count">
            <b>{active.num}</b> / 0{STORIES.length}
          </span>
        </div>

        <h2 className="sr-only" id="stories-title">Love stories</h2>

        <div className="stories__track" ref={trackRef}>
          {STORIES.map((s) => (
            <article
              className="story"
              key={s.id}
              style={{ '--sc-a': s.theme.a, '--sc-b': s.theme.b, '--sc-light': s.theme.light }}
            >
              <div className="story__frame" data-cursor={s.names}>
                <img
                  className="story__img"
                  src={photo(s.image, 720)}
                  srcSet={photoSet(s.image, 720)}
                  alt={s.alt}
                  loading="lazy"
                  decoding="async"
                  width="720"
                  height="900"
                />
                <span className="story__tint" aria-hidden="true" />
                <span className="story__light" aria-hidden="true" />
                <span className="story__streak" aria-hidden="true" />
                <span className="story__grain" aria-hidden="true" />
                <span className="story__vig" aria-hidden="true" />
                <span className="story__num" aria-hidden="true">{s.num}</span>
                <span className="story__stamp">{s.duration}</span>
              </div>
              <div className="story__text">
                <h3 className="story__title">{s.names}</h3>
                <p className="story__frag">&ldquo;{s.fragment}&rdquo;</p>
                <p className="micro story__meta">{s.meta}</p>
              </div>
            </article>
          ))}

          <div className="stories__end">
            <h3>
              None of them
              <br />
              started with
              <br />
              a perfect photo
            </h3>
            <p>
              They started with one honest line, sent late, to someone whose
              answer turned out to be worth waiting for.
            </p>
          </div>
        </div>

        <div className="stories__progress" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
