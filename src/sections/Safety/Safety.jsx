import { useRef } from 'react';
import { ScanFace, ShieldAlert, EyeOff } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import './Safety.css';

const PILLARS = [
  {
    id: 'verify',
    title: 'Live selfie verification',
    desc: 'A short live check ties one face to one account. Verified profiles carry a mark, and unverified accounts cannot start conversations.',
    Icon: ScanFace,
  },
  {
    id: 'fraud',
    title: 'Fraud caught early',
    desc: 'Patterns that look like a script rather than a person — copied bios, mass messaging, money talk — are flagged and suspended automatically.',
    Icon: ShieldAlert,
  },
  {
    id: 'privacy',
    title: 'Privacy you control',
    desc: 'Decide who sees your location, your photos and whether you appear online at all. Nothing is shared by default, and nothing is sold.',
    Icon: EyeOff,
  },
];

const STATS = [
  { value: '100%', label: 'Messages encrypted end to end' },
  { value: '<15 min', label: 'Median time to act on a report' },
  { value: '24/7', label: 'Humans on the safety desk' },
  { value: 'Zero', label: 'Tolerance for harassment' },
];

export function Safety() {
  const rootRef = useRef(null);
  const reduced = useReducedMotion();

  useIsomorphicLayoutEffect(() => {
    if (reduced) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.safe__head > *', {
        opacity: 0,
        y: 28,
        duration: 1.05,
        stagger: 0.08,
        ease: 'expo.out',
        scrollTrigger: { trigger: rootRef.current, start: 'top 80%', once: true },
      });

      gsap.from('.safe__pillar', {
        opacity: 0,
        y: 34,
        duration: 1.05,
        stagger: 0.11,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.safe__pillars', start: 'top 84%', once: true },
      });

      gsap.from('.safe__stat', {
        opacity: 0,
        y: 20,
        duration: 0.9,
        stagger: 0.07,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.safe__stats', start: 'top 88%', once: true },
      });
    }, rootRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section className="section safe" id="safety" ref={rootRef} aria-labelledby="safe-title">
      <div className="shell">
        <div className="safe__head">
          <p className="micro safe__eyebrow">
            <em aria-hidden="true" />
            10 — Safety, in detail
          </p>
          <h2 className="safe__title" id="safe-title">
            Safe isn&rsquo;t a feature.
            <br />
            <em>It is the floor everything else stands on.</em>
          </h2>
          <p className="body">
            The animation above is the idea. This is the implementation — the part
            that has to hold up on a bad night, not a good one.
          </p>
        </div>

        <ul className="safe__pillars">
          {PILLARS.map(({ id, title, desc, Icon }) => (
            <li className="safe__pillar" key={id}>
              <span className="safe__icon" aria-hidden="true">
                <Icon size={20} strokeWidth={1.3} />
              </span>
              <h3 className="safe__pillarName">{title}</h3>
              <p className="safe__pillarDesc">{desc}</p>
            </li>
          ))}
        </ul>

        <dl className="safe__stats">
          {STATS.map((s) => (
            <div className="safe__stat" key={s.label}>
              <dt className="safe__statValue">{s.value}</dt>
              <dd className="safe__statLabel">{s.label}</dd>
            </div>
          ))}
        </dl>

        <p className="safe__note">
          Blocking is instant and silent — they are never told. Reports go to a
          person, not a queue, and you get told what happened.
        </p>
      </div>
    </section>
  );
}
