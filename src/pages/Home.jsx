import { useRef } from 'react';
import { HeroSignal } from '@/sections/HeroSignal/HeroSignal';
import { Constellation } from '@/sections/Constellation/Constellation';
import { VibeMatcher } from '@/sections/VibeMatcher/VibeMatcher';
import { Personality } from '@/sections/Personality/Personality';
import { Compatibility } from '@/sections/Compatibility/Compatibility';
import { Features } from '@/sections/Features/Features';
import { Conversation } from '@/sections/Conversation/Conversation';
import { Communication } from '@/sections/Communication/Communication';
import { Trust } from '@/sections/Trust/Trust';
import { Safety } from '@/sections/Safety/Safety';
import { HowItWorks } from '@/sections/HowItWorks/HowItWorks';
import { Stories } from '@/sections/Stories/Stories';
import { CoinsSection } from '@/sections/Coins/Coins';
import { HumanNetwork } from '@/sections/HumanNetwork/HumanNetwork';
import { FAQ } from '@/sections/FAQ/FAQ';
import { FinalCTA } from '@/sections/FinalCTA/FinalCTA';
import { Footer } from '@/components/Footer/Footer';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { createSectionTransitions } from '@/animations/transitions';

/**
 * Page order alternates deliberately: a pinned cinematic scene, then a still
 * section that answers it in plain language. The moving parts carry the feeling,
 * the still parts carry the facts, and neither has to do both.
 */
export function Home({ ready }) {
  const rootRef = useRef(null);
  const reduced = useReducedMotion();

  useIsomorphicLayoutEffect(() => {
    if (!ready || !rootRef.current) return undefined;
    return createSectionTransitions(rootRef.current, { reduced });
  }, [ready, reduced]);

  return (
    <div ref={rootRef}>
      <HeroSignal ready={ready} />
      <Constellation />
      <VibeMatcher />
      <Personality />
      <Compatibility />
      <Conversation />
      <Communication />
      <Features />
      <Trust />
      <Safety />
      <HowItWorks />
      <Stories />
      <CoinsSection />
      <HumanNetwork />
      <FAQ />
      <FinalCTA />
      <Footer />
    </div>
  );
}
