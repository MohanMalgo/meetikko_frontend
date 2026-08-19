import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { updateScroll } from '@/lib/scroll';

let lenisInstance = null;

export const getLenis = () => lenisInstance;

/**
 * Smooth scroll, driven off GSAP's ticker so Lenis and ScrollTrigger advance
 * inside the same frame. Without this they run on separate rAF loops and pinned
 * sections visibly lag behind the content by one frame.
 */
export function useLenis({ enabled = true } = {}) {
  const ref = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;

    const lenis = new Lenis({
      duration: 0.95,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.25,
      touchMultiplier: 1.9,
      syncTouch: false,
      autoRaf: false,
    });

    ref.current = lenis;
    lenisInstance = lenis;

    lenis.on('scroll', (e) => {
      ScrollTrigger.update();
      updateScroll(e);
    });

    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(500, 33);

    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      if (lenisInstance === lenis) lenisInstance = null;
      ref.current = null;
    };
  }, [enabled]);

  return ref;
}

/** Anchor navigation that works whether Lenis is running or not. */
export function scrollToSection(id, offset = 0) {
  const target = document.getElementById(id);
  if (!target) return;
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.4 });
  } else {
    const top = target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: 'smooth' });
  }
}

export function stopLenis() { getLenis()?.stop(); }
export function startLenis() { getLenis()?.start(); }
