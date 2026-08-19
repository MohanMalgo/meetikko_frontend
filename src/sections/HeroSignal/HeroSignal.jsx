import { useRef } from 'react';
import { ArrowDownRight, BadgeCheck } from 'lucide-react';
import { ConnectionCore } from '@/components/ConnectionCore/ConnectionCore';
import { StoreButtons } from '@/components/StoreButtons/StoreButtons';
import { photo, PORTRAITS } from '@/lib/media';
import { SplitLines } from '@/components/Reveal/SplitLines';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useIsMobile, useReducedMotion } from '@/hooks/useMediaQuery';
import { scrollToSection } from '@/hooks/useLenis';
import { createHeroIntro, createHeroScroll } from '@/animations/heroAnimations';
import './HeroSignal.css';

const HEADLINE = ["There's", 'a signal', 'between us'];

export function HeroSignal({ ready }) {
  const rootRef = useRef(null);
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();
  const progress = useScrollProgress(rootRef, { start: 'top top', end: 'bottom top' });

  useIsomorphicLayoutEffect(() => {
    if (!ready || !rootRef.current) return undefined;
    const killIntro = createHeroIntro(rootRef.current, { reduced });
    const killScroll = createHeroScroll(rootRef.current, { reduced });
    return () => { killIntro(); killScroll(); };
  }, [ready, reduced]);

  return (
    <section className="section hero" id="top" ref={rootRef} aria-labelledby="hero-title">
      <div className="hero__core" aria-hidden="true">
        <ConnectionCore
          progressRef={progress}
          reduced={reduced}
          scale={isMobile ? 0.86 : 1}
          quality={isMobile ? 'low' : 'high'}
        />
      </div>
      <div className="hero__veil" aria-hidden="true" />

      <div className="shell hero__grid">
        <p className="micro hero__eyebrow">
          <b>01</b>
          <em aria-hidden="true" />
          The signal
        </p>

        <SplitLines
          id="hero-title"
          as="h1"
          className="display hero__type"
          lines={HEADLINE}
          mode="chars"
          manual
        />

        <div className="hero__band">
          <p className="hero__aside">
            Somewhere in the noise there is a person already tuned to your frequency.
            <b> Meetikko listens for that</b> — not for your best photograph.
          </p>

          <div className="hero__actions">
            <StoreButtons />
            <a
              className="hero__ghost link-flow"
              href="#vibe-matcher"
              onClick={(e) => { e.preventDefault(); scrollToSection('vibe-matcher', -40); }}
            >
              Try the vibe matcher
              <ArrowDownRight size={14} strokeWidth={1.4} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <aside className="hero__card" aria-label="Example match">
        <div className="hero__cardTop">
          <span className="hero__cardPic">
            <img
              src={photo(PORTRAITS.maya, 160, 70)}
              alt=""
              loading="lazy"
              decoding="async"
              width="44"
              height="44"
            />
          </span>
          <div className="hero__cardWho">
            <p>
              Maya, 25
              <BadgeCheck size={13} strokeWidth={1.8} aria-hidden="true" />
            </p>
            <span className="micro">Bengaluru · online now</span>
          </div>
          <span className="hero__cardScore">96<sup>%</sup></span>
        </div>
        <p className="hero__cardLine">
          Matched on late drives, film scores and an unreasonable coffee opinion.
        </p>
        <div className="hero__cardTags">
          <span>Music</span>
          <span>Late drives</span>
          <span>Coffee</span>
        </div>
      </aside>

      <p className="micro hero__side" aria-hidden="true">Resonance over algorithms</p>

      <div className="hero__cue micro" aria-hidden="true">
        <i />
        <span>Scroll</span>
      </div>

      <div className="grain" aria-hidden="true" />
    </section>
  );
}
