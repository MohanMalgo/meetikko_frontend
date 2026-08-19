import { useCallback, useEffect, useState } from 'react';
import { Cursor } from '@/components/Cursor/Cursor';
import { Header } from '@/components/Header/Header';
import { Preloader } from '@/components/Preloader/Preloader';
import { ParticleField } from '@/components/ParticleField/ParticleField';
import { Home } from '@/pages/Home';
import { useLenis, scrollToSection } from '@/hooks/useLenis';
import { useReducedMotion, useIsMobile } from '@/hooks/useMediaQuery';
import { bindPointer } from '@/lib/pointer';
import { ScrollTrigger } from '@/lib/gsap';
import '@/components/ParticleField/AmbientField.css';

export function App() {
  const [ready, setReady] = useState(false);
  const reduced = useReducedMotion();
  const isMobile = useIsMobile();

  useLenis({ enabled: !reduced });

  useEffect(() => bindPointer(), []);

  // The page starts at the top no matter what the browser restored, otherwise the
  // opening sequence plays to an empty viewport.
  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }, []);

  // Fonts change line-heights, which shifts every ScrollTrigger start/end.
  useEffect(() => {
    if (!document.fonts) return undefined;
    let cancelled = false;
    document.fonts.ready.then(() => { if (!cancelled) ScrollTrigger.refresh(); });
    return () => { cancelled = true; };
  }, []);

  const handleReady = useCallback(() => {
    setReady(true);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  const handleEnter = useCallback(() => scrollToSection('download', -20), []);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>

      <Preloader onComplete={handleReady} />
      <Cursor />

      <div className="ambient__glow" aria-hidden="true" />
      <ParticleField
        className="ambient"
        reduced={reduced}
        density={isMobile ? 0.7 : 1}
      />

      <Header onEnter={handleEnter} />

      <main id="main">
        <Home ready={ready} />
      </main>
    </>
  );
}
