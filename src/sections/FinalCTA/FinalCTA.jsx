import { useCallback, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useIsMobile, useIsTouch, useReducedMotion } from '@/hooks/useMediaQuery';
import { SplitLines } from '@/components/Reveal/SplitLines';
import { PortalOverlay } from '@/components/Portal/PortalOverlay';
import { StoreButtons } from '@/components/StoreButtons/StoreButtons';
import { CollapseField } from './CollapseField';
import './FinalCTA.css';

const LINES = ['Maybe', 'your person', 'is already', 'out there'];

export function FinalCTA() {
  const rootRef = useRef(null);
  const pinRef = useRef(null);
  const btnRef = useRef(null);
  const haloRef = useRef(null);
  const isMobile = useIsMobile();
  const touch = useIsTouch();
  const reduced = useReducedMotion();
  const progress = useRef(reduced ? 0.8 : 0);
  const attract = useRef(0);
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState(null);

  useIsomorphicLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;

    const ctx = gsap.context(() => {
      if (reduced) { progress.current = 0.8; return; }

      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        pin: pinRef.current,
        pinSpacing: false,
        anticipatePin: 1,
        onUpdate: (self) => { progress.current = self.progress; },
        onRefresh: (self) => { progress.current = self.progress; },
      });

      gsap.from('.cta__type .line-inner', {
        yPercent: 120,
        opacity: 0,
        duration: 1.35,
        stagger: 0.085,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 52%', once: true },
      });

      gsap.from(['.cta__eyebrow', '.cta__go', '.cta__store', '.cta__note'], {
        opacity: 0,
        y: 30,
        duration: 1.15,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 42%', once: true },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reduced]);

  /* Hover: the button becomes a portal and the particle field leans toward it. */
  useIsomorphicLayoutEffect(() => {
    const btn = btnRef.current;
    const halo = haloRef.current;
    if (!btn || touch || reduced) return undefined;

    const enter = () => {
      gsap.to(attract, { current: 1, duration: 0.9, ease: 'power2.out' });
      gsap.to(btn, { scale: 1.06, duration: 0.7, ease: 'expo.out' });
      gsap.fromTo(
        halo,
        { scale: 0.35, opacity: 0.9 },
        { scale: 1.9, opacity: 0, duration: 1.5, ease: 'expo.out', repeat: -1, repeatDelay: 0.15 }
      );
    };

    const leave = () => {
      gsap.to(attract, { current: 0, duration: 1.1, ease: 'power2.out' });
      gsap.to(btn, { scale: 1, duration: 0.8, ease: 'expo.out' });
      gsap.killTweensOf(halo);
      gsap.to(halo, { opacity: 0, duration: 0.4 });
    };

    const move = (e) => {
      const r = btn.getBoundingClientRect();
      btn.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      btn.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
      gsap.to(btn, {
        x: ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * 16,
        y: ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * 12,
        duration: 0.8,
        ease: 'power3.out',
      });
    };

    const onLeave = () => {
      leave();
      gsap.to(btn, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.5)' });
    };

    btn.addEventListener('pointerenter', enter);
    btn.addEventListener('pointerleave', onLeave);
    btn.addEventListener('pointermove', move);

    return () => {
      btn.removeEventListener('pointerenter', enter);
      btn.removeEventListener('pointerleave', onLeave);
      btn.removeEventListener('pointermove', move);
      gsap.killTweensOf([btn, halo, attract]);
      attract.current = 0;
    };
  }, [touch, reduced]);

  const handleClick = useCallback((e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    setOpen(true);
  }, []);

  return (
    <>
      <section className="section cta" id="download" ref={rootRef} aria-labelledby="cta-title">
        <div className="cta__pin" ref={pinRef}>
          <CollapseField progressRef={progress} attractRef={attract} reduced={reduced} isMobile={isMobile} />

          <div className="cta__inner">
            <p className="micro cta__eyebrow">16 — Start your story</p>

            <SplitLines id="cta-title" as="h2" className="cta__type" lines={LINES} manual />

            <div style={{ position: 'relative', display: 'inline-flex' }}>
              <span className="cta__halo" ref={haloRef} aria-hidden="true" />
              <button className="cta__go" type="button" ref={btnRef} onClick={handleClick} data-cursor="Enter">
                <span>Begin your journey</span>
              </button>
            </div>

            <StoreButtons size="lg" className="cta__store" />

            <p className="micro cta__note">
              Free to join · <b>18+</b> · delete your account in two taps, any time
            </p>
          </div>
        </div>
      </section>

      <PortalOverlay open={open} origin={origin} onClose={() => setOpen(false)} />
    </>
  );
}
