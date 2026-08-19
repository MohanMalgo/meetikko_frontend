import { useRef } from 'react';
import { Check, Minus } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import './Coins.css';

const FREE = [
  'Your profile and verification',
  'Browsing and interest matching',
  'Every match you are shown',
  'The first message, always',
];

const COSTED = [
  'Voice calls, per minute',
  'Video calls, per minute',
  'Sending a note before matching',
];

const PACKS = [
  { id: 'starter', name: 'Starter', coins: 100, note: 'A few long calls' },
  { id: 'regular', name: 'Regular', coins: 500, bonus: '+50 bonus', note: 'Most people land here', featured: true },
  { id: 'devoted', name: 'Devoted', coins: 1200, bonus: '+200 bonus', note: 'For the nightly-call phase' },
];

export function CoinsSection() {
  const rootRef = useRef(null);
  const reduced = useReducedMotion();

  useIsomorphicLayoutEffect(() => {
    if (reduced) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.coins__head > *', {
        opacity: 0,
        y: 28,
        duration: 1.05,
        stagger: 0.08,
        ease: 'expo.out',
        scrollTrigger: { trigger: rootRef.current, start: 'top 80%', once: true },
      });

      gsap.from(['.coins__col', '.coins__pack'], {
        opacity: 0,
        y: 34,
        duration: 1.05,
        stagger: 0.09,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.coins__body', start: 'top 82%', once: true },
      });

      // The stack keeps turning — a coin is the one object on the page that spins.
      gsap.to('.coins__disc', {
        rotationY: 360,
        duration: 9,
        ease: 'none',
        repeat: -1,
        stagger: { each: 0.35, from: 'end' },
        scrollTrigger: { trigger: rootRef.current, start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' },
      });
    }, rootRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section className="section coins" id="coins" ref={rootRef} aria-labelledby="coins-title">
      <div className="shell">
        <div className="coins__head">
          <p className="micro coins__eyebrow">
            <em aria-hidden="true" />
            13 — How coins work
          </p>
          <h2 className="coins__title" id="coins-title">
            Meeting is free.
            <br />
            <em>Staying up talking is the part you pay for.</em>
          </h2>
          <p className="body">
            No subscription, no locked inbox, no algorithm that quietly buries you
            until you upgrade. Coins only ever buy time on a call.
          </p>
        </div>

        <div className="coins__body">
          <div className="coins__stack" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <span className="coins__disc" key={i} style={{ '--i': i }}>
                <i />
              </span>
            ))}
          </div>

          <div className="coins__cols">
            <div className="coins__col">
              <p className="micro coins__colHead">Always free</p>
              <ul>
                {FREE.map((f) => (
                  <li key={f}>
                    <Check size={14} strokeWidth={1.6} aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="coins__col coins__col--paid">
              <p className="micro coins__colHead">Costs coins</p>
              <ul>
                {COSTED.map((f) => (
                  <li key={f}>
                    <Minus size={14} strokeWidth={1.6} aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <ul className="coins__packs">
          {PACKS.map((p) => (
            <li className="coins__pack" key={p.id} data-featured={p.featured ? 'true' : 'false'}>
              <p className="micro coins__packName">{p.name}</p>
              <p className="coins__packCoins">
                {p.coins.toLocaleString('en-US')}
                <span>coins</span>
              </p>
              {p.bonus && <p className="coins__packBonus">{p.bonus}</p>}
              <p className="coins__packNote">{p.note}</p>
            </li>
          ))}
        </ul>

        <p className="micro coins__fine">
          Prices are shown in your local currency inside the app · purchases are
          non-refundable except where something technically failed
        </p>
      </div>
    </section>
  );
}
