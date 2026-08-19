import { useRef } from 'react';
import { Waves, Lock, Video, BadgeCheck } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import './Features.css';

const FEATURES = [
  {
    id: 'matching',
    num: '01',
    title: 'Signal matching',
    desc: 'Compatibility read from values, rhythm and the things you keep returning to — not from who paid to be seen first.',
    spec: 'No boosted profiles · no pay-to-rank',
    Icon: Waves,
  },
  {
    id: 'chat',
    num: '02',
    title: 'Chat only you two can read',
    desc: 'Messages are encrypted on your device and decrypted on theirs. We could not read them if we wanted to.',
    spec: 'End-to-end encrypted · keys stay on device',
    Icon: Lock,
  },
  {
    id: 'calls',
    num: '03',
    title: 'Voice and video that feel present',
    desc: 'Hear the pauses. Watch someone look away to think. Meet properly before you ever agree to meet.',
    spec: 'HD audio · adaptive video · leave anytime',
    Icon: Video,
  },
  {
    id: 'verified',
    num: '04',
    title: 'Real people, checked',
    desc: 'A live selfie check ties one human to one account. Verified profiles carry a mark you can actually trust.',
    spec: 'Live facial match · one person, one account',
    Icon: BadgeCheck,
  },
];

export function Features() {
  const rootRef = useRef(null);
  const reduced = useReducedMotion();

  useIsomorphicLayoutEffect(() => {
    if (reduced) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.feat__head > *', {
        opacity: 0,
        y: 30,
        duration: 1.05,
        stagger: 0.08,
        ease: 'expo.out',
        scrollTrigger: { trigger: rootRef.current, start: 'top 78%', once: true },
      });

      // Rows arrive one at a time, each with its rule drawing out from the left.
      gsap.utils.toArray('.feat__row').forEach((row) => {
        gsap
          .timeline({ scrollTrigger: { trigger: row, start: 'top 88%', once: true } })
          .from(row.querySelector('.feat__rule'), { scaleX: 0, duration: 1, ease: 'expo.out' }, 0)
          .from(row.querySelectorAll('.feat__num, .feat__body'), {
            opacity: 0,
            y: 22,
            duration: 0.9,
            stagger: 0.08,
            ease: 'expo.out',
          }, 0.08)
          // Opacity only: this element owns its transform via the CSS hover, and
          // animating it from both sides makes each fight the other.
          .from(row.querySelector('.feat__glyph'), { opacity: 0, duration: 0.9, ease: 'expo.out' }, 0.2);
      });
    }, rootRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section className="section feat" id="features" ref={rootRef} aria-labelledby="feat-title">
      <div className="shell">
        <div className="feat__head">
          <p className="micro feat__eyebrow">
            <em aria-hidden="true" />
            08 — What you actually get
          </p>
          <h2 className="feat__title" id="feat-title">
            Four things,
            <br />
            done <em>properly</em>
          </h2>
          <p className="body">
            No feature wall. Meetikko does a small number of things and refuses to
            cut corners on any of them.
          </p>
        </div>

        <ul className="feat__list">
          {FEATURES.map(({ id, num, title, desc, spec, Icon }) => (
            <li className="feat__row" key={id}>
              <span className="feat__rule" aria-hidden="true" />
              <span className="feat__num" aria-hidden="true">{num}</span>
              <div className="feat__body">
                <h3 className="feat__name">{title}</h3>
                <p className="feat__desc">{desc}</p>
                <p className="micro feat__spec">{spec}</p>
              </div>
              <span className="feat__glyph" aria-hidden="true">
                <Icon size={22} strokeWidth={1.2} />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
