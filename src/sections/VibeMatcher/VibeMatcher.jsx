import { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Coins } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { photo } from '@/lib/media';
import { MagneticButton } from '@/components/MagneticButton/MagneticButton';
import { scrollToSection } from '@/hooks/useLenis';
import { VIBES, PASSIONS, resonance } from './vibes';
import './VibeMatcher.css';

const R = 46;
const CIRC = 2 * Math.PI * R;

export function VibeMatcher() {
  const rootRef = useRef(null);
  const arcRef = useRef(null);
  const numRef = useRef(null);
  const shownRef = useRef(0);
  const [vibeId, setVibeId] = useState(VIBES[0].id);
  const [passion, setPassion] = useState('Coffee');
  const reduced = useReducedMotion();

  const vibe = useMemo(() => VIBES.find((v) => v.id === vibeId) ?? VIBES[0], [vibeId]);
  const score = useMemo(() => resonance(vibe, passion), [vibe, passion]);

  /* The dial and the number are driven from one tween so they can never
     disagree, and the tween starts from whatever is currently on screen rather
     than from zero — changing a chip nudges the value instead of resetting it. */
  useIsomorphicLayoutEffect(() => {
    const arc = arcRef.current;
    const num = numRef.current;
    if (!arc || !num) return undefined;

    const state = { v: shownRef.current };
    const apply = () => {
      shownRef.current = state.v;
      arc.style.strokeDashoffset = String(CIRC * (1 - state.v / 100));
      num.textContent = String(Math.round(state.v));
    };

    if (reduced) { state.v = score; apply(); return undefined; }

    const tween = gsap.to(state, {
      v: score,
      duration: 1.05,
      ease: 'expo.out',
      onUpdate: apply,
    });
    return () => tween.kill();
  }, [score, reduced]);

  /* Result contents cross-fade whenever the person changes. */
  useIsomorphicLayoutEffect(() => {
    if (reduced) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ['.vibe__who', '.vibe__quote', '.vibe__tags'],
        { opacity: 0, y: 14, filter: 'blur(6px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.7, stagger: 0.06, ease: 'expo.out', overwrite: true }
      );
    }, rootRef);
    return () => ctx.revert();
  }, [vibeId, reduced]);

  useIsomorphicLayoutEffect(() => {
    if (reduced) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.vibe__head > *', {
        opacity: 0,
        y: 28,
        duration: 1.05,
        stagger: 0.08,
        ease: 'expo.out',
        scrollTrigger: { trigger: rootRef.current, start: 'top 78%', once: true },
      });
      gsap.from(['.vibe__step', '.vibe__result'], {
        opacity: 0,
        y: 34,
        duration: 1.15,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: rootRef.current, start: 'top 62%', once: true },
      });
    }, rootRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section className="section vibe" id="vibe-matcher" ref={rootRef} aria-labelledby="vibe-title">
      <div className="shell">
        <div className="vibe__head">
          <p className="micro vibe__eyebrow">
            <em aria-hidden="true" />
            03 — The vibe matcher
          </p>
          <h2 className="vibe__title" id="vibe-title">
            Try it before
            <br />
            you download <em>anything</em>
          </h2>
          <p className="body">
            Pick the energy you are actually in, and one thing you genuinely care
            about. This is the same signal our matching runs on — no photos
            involved yet.
          </p>
        </div>

        <div className="vibe__grid">
          <div>
            <div className="vibe__step">
              <p className="micro vibe__stepLabel"><b>01</b> Choose your vibe</p>
              <ul className="vibe__list">
                {VIBES.map((v) => (
                  <li key={v.id}>
                    <button
                      className="vibe__opt"
                      type="button"
                      aria-pressed={v.id === vibeId}
                      onClick={() => setVibeId(v.id)}
                    >
                      <span className="vibe__optDot" aria-hidden="true" />
                      <span className="vibe__optName">{v.label}</span>
                      <span className="vibe__optNote">{v.note}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="vibe__step">
              <p className="micro vibe__stepLabel"><b>02</b> Pick one passion</p>
              <div className="vibe__chips">
                {PASSIONS.map((p) => (
                  <button
                    key={p}
                    className="vibe__chip"
                    type="button"
                    aria-pressed={p === passion}
                    data-shared={vibe.match.tags.includes(p)}
                    onClick={() => setPassion(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="vibe__result" aria-live="polite">
            <div className="vibe__meter">
              <div className="vibe__dial">
                <svg viewBox="0 0 110 110" aria-hidden="true">
                  <defs>
                    <linearGradient id="vibeGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="var(--violet-soft)" />
                      <stop offset="100%" stopColor="var(--coral)" />
                    </linearGradient>
                  </defs>
                  <circle className="track" cx="55" cy="55" r={R} />
                  <circle
                    className="arc"
                    cx="55"
                    cy="55"
                    r={R}
                    ref={arcRef}
                    style={{ strokeDasharray: CIRC, strokeDashoffset: CIRC }}
                  />
                </svg>
                <p className="vibe__dialNum">
                  <b ref={numRef}>0</b>
                  <sup>%</sup>
                </p>
              </div>

              <div className="vibe__who">
                <div className="vibe__portraitRow">
                  <span className="vibe__portrait">
                    <img
                      src={photo(vibe.match.portrait, 160, 70)}
                      alt={`${vibe.match.name}, ${vibe.match.age}, from ${vibe.match.city}`}
                      loading="lazy"
                      decoding="async"
                      width="52"
                      height="52"
                    />
                  </span>
                  <div>
                    <h3 className="vibe__whoName">
                      {vibe.match.name} <span>{vibe.match.age}</span>
                    </h3>
                    <p className="micro">{vibe.match.city} · {vibe.match.speaks}</p>
                  </div>
                </div>
                <p className="vibe__live"><i aria-hidden="true" />Online now</p>
              </div>
            </div>

            <p className="vibe__quote">{vibe.match.quote}</p>

            <div className="vibe__tags">
              {vibe.match.tags.map((t) => (
                <span className="vibe__tag" key={t} data-on={t === passion}>{t}</span>
              ))}
            </div>

            <div className="vibe__foot">
              <p className="vibe__cost">
                <Coins size={13} strokeWidth={1.5} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px', marginRight: '0.4rem' }} />
                First message <b>free</b> · calls from 10 coins
              </p>
              <MagneticButton
                className="btn"
                strength={16}
                innerStrength={8}
                onClick={() => scrollToSection('download', -40)}
              >
                Meet people like this
                <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
