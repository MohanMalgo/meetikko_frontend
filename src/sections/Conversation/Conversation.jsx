import { useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { pointer } from '@/lib/pointer';
import { clamp, mapRange } from '@/lib/math';
import { FloatingMessage } from '@/components/FloatingMessage/FloatingMessage';
import { ConversationTrail } from './ConversationTrail';
import { MESSAGES, DEPTH_END } from './messages';
import './Conversation.css';

export function Conversation() {
  const rootRef = useRef(null);
  const pinRef = useRef(null);
  const spaceRef = useRef(null);
  const itemRefs = useRef([]);
  const reduced = useReducedMotion();
  const progress = useRef(reduced ? 0.6 : 0);
  const stageRef = useRef(0);
  const [stage, setStage] = useState(0);

  useIsomorphicLayoutEffect(() => {
    const el = rootRef.current;
    if (!el || reduced) return undefined;

    const ctx = gsap.context(() => {
      const size = { w: window.innerWidth, h: window.innerHeight };
      const onResize = () => { size.w = window.innerWidth; size.h = window.innerHeight; };
      window.addEventListener('resize', onResize);

      /**
       * Fly the camera through the message field. Each message is placed in real
       * 3D via translate3d inside a perspective root, so scale, overlap and
       * parallax all fall out of the projection rather than being faked.
       */
      const place = (p) => {
        const camZ = -1400 + p * (DEPTH_END + 2600);
        let nearest = 0;
        let nearestDist = Infinity;

        MESSAGES.forEach((m, i) => {
          const node = itemRefs.current[i];
          if (!node) return;
          const depth = m.z - camZ;
          const dist = Math.abs(depth);
          if (dist < nearestDist) { nearestDist = dist; nearest = i; }

          // Fade in from the far distance, hold, then blow past the viewer.
          const opacity =
            depth > 0
              ? clamp(mapRange(depth, 3000, 900, 0, 1))
              : clamp(mapRange(depth, -900, -80, 0, 1));

          const blur = clamp(mapRange(dist, 260, 2200, 0, 9)) + (depth < -200 ? 4 : 0);
          const px = m.x * size.w * 0.5 + pointer.sx * 26 * (1 - dist / 4000);
          const py = m.y * size.h * 0.42 + pointer.sy * 18;

          node.style.opacity = String(opacity);
          node.style.filter = opacity > 0.01 ? `blur(${blur.toFixed(2)}px)` : 'none';
          node.style.transform =
            `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, ${(-depth * 0.32).toFixed(1)}px)` +
            ` rotateY(${(m.tilt + pointer.sx * 4).toFixed(2)}deg) rotateX(${(-pointer.sy * 3).toFixed(2)}deg)`;
          node.style.zIndex = String(Math.max(1, 1000 - Math.round(dist / 10)));
        });

        if (stageRef.current !== nearest) { stageRef.current = nearest; setStage(nearest); }
      };

      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        pin: pinRef.current,
        pinSpacing: false,
        anticipatePin: 1,
        onUpdate: (self) => { progress.current = self.progress; place(self.progress); },
        onRefresh: (self) => { progress.current = self.progress; place(self.progress); },
      });

      // Pointer parallax needs its own frame loop, otherwise the scene only reacts
      // while the page is actually scrolling.
      let raf = 0;
      let live = false;
      const loop = () => { place(progress.current); raf = requestAnimationFrame(loop); };
      const io = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !live) { live = true; raf = requestAnimationFrame(loop); }
        else if (!entry.isIntersecting && live) { live = false; cancelAnimationFrame(raf); }
      });
      io.observe(el);

      gsap.from(['.conv__eyebrow', '.conv__intro', '.conv__rail'], {
        opacity: 0,
        y: 26,
        duration: 1.1,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 65%', once: true },
      });

      place(0);

      return () => {
        window.removeEventListener('resize', onResize);
        cancelAnimationFrame(raf);
        io.disconnect();
      };
    }, rootRef);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section className="section conv" data-scene id="conversation" ref={rootRef} aria-labelledby="conv-title">
      <div className="conv__pin" ref={pinRef}>
        <ConversationTrail progressRef={progress} reduced={reduced} />

        <p className="micro conv__eyebrow">
          <em aria-hidden="true" />
          06 — The first conversation
        </p>

        <h2 className="sr-only" id="conv-title">The first conversation</h2>

        <div className="conv__space" ref={spaceRef}>
          {MESSAGES.map((m, i) => (
            <FloatingMessage
              key={m.id}
              message={m}
              ref={(node) => { itemRefs.current[i] = node; }}
            />
          ))}
        </div>

        <ul className="conv__rail" aria-hidden="true">
          {MESSAGES.map((m, i) => (
            <li key={m.id} data-on={i === stage}>
              <i />
              {m.stage}
            </li>
          ))}
        </ul>

        <div className="conv__intro">
          <p>
            Nobody falls for an opening line. They fall for the third reply — the
            one that proves someone was actually listening.
          </p>
        </div>
      </div>

      <ol className="sr-only">
        {MESSAGES.map((m) => (
          <li key={m.id}>{`${m.stage}: ${m.typing ? 'typing' : m.text}`}</li>
        ))}
      </ol>
    </section>
  );
}
