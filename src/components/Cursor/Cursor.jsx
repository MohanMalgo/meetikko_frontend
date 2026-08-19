import { useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useIsTouch, useReducedMotion } from '@/hooks/useMediaQuery';
import './Cursor.css';

/**
 * A trailing accent ring that follows the real cursor.
 *
 * It deliberately does NOT replace the system cursor. Hiding the native pointer
 * means one compositing quirk — or simply not having moved the mouse yet — leaves
 * the user with no pointer at all. The native cursor always stays; this is
 * decoration that rides along with it.
 *
 * State comes from `data-cursor` on any element ("link" | "view" | "drag" | a
 * custom label), read by delegation so no section has to wire it up.
 */
export function Cursor() {
  const ringRef = useRef(null);
  const labelRef = useRef(null);
  const touch = useIsTouch();
  const reduced = useReducedMotion();

  useIsomorphicLayoutEffect(() => {
    if (touch || reduced) return undefined;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!ring) return undefined;

    const xTo = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3.out' });

    let awake = false;

    const onMove = (e) => {
      if (!awake) {
        // Jump to the pointer on the very first move so the ring never flies in
        // from the top-left corner of the page.
        awake = true;
        gsap.set(ring, { x: e.clientX, y: e.clientY });
        gsap.to(ring, { autoAlpha: 1, duration: 0.4, ease: 'power2.out' });
      }
      xTo(e.clientX);
      yTo(e.clientY);
    };

    const setState = (state) => {
      const isLabel = state && !['link', 'view', 'drag', 'default'].includes(state);
      const wide = isLabel || state === 'drag' || state === 'view';
      if (label) {
        if (isLabel) label.textContent = state;
        else if (state === 'drag') label.textContent = 'Drag';
        else if (state === 'view') label.textContent = 'Explore';
      }

      const size = state === 'default' ? 34 : wide ? 74 : 52;
      gsap.to(ring, {
        width: size,
        height: size,
        margin: `${-size / 2}px 0 0 ${-size / 2}px`,
        borderColor: state === 'default' ? 'rgba(232,228,220,0.4)' : 'rgba(255,165,147,0.9)',
        duration: 0.45,
        ease: 'expo.out',
      });
      if (label) {
        gsap.to(label, {
          opacity: wide ? 1 : 0,
          scale: wide ? 1 : 0.7,
          duration: 0.35,
          ease: 'expo.out',
        });
      }
    };

    const onOver = (e) => {
      const el = e.target instanceof Element ? e.target.closest('[data-cursor], a, button') : null;
      setState(el ? el.getAttribute('data-cursor') || 'link' : 'default');
    };

    const onOut = (e) => {
      const el = e.target instanceof Element ? e.target.closest('[data-cursor], a, button') : null;
      const next = e.relatedTarget instanceof Element ? e.relatedTarget.closest('[data-cursor], a, button') : null;
      if (el && !next) setState('default');
    };

    const onDown = () => gsap.to(ring, { scale: 0.8, duration: 0.2, ease: 'power2.out' });
    const onUp = () => gsap.to(ring, { scale: 1, duration: 0.35, ease: 'expo.out' });
    const onLeaveWindow = () => gsap.to(ring, { autoAlpha: 0, duration: 0.25 });
    const onEnterWindow = () => { if (awake) gsap.to(ring, { autoAlpha: 1, duration: 0.25 }); };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver);
    document.addEventListener('pointerout', onOut);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    document.addEventListener('pointerleave', onLeaveWindow);
    document.addEventListener('pointerenter', onEnterWindow);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerout', onOut);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointerleave', onLeaveWindow);
      document.removeEventListener('pointerenter', onEnterWindow);
      gsap.killTweensOf([ring, label]);
    };
  }, [touch, reduced]);

  if (touch || reduced) return null;

  return (
    <div className="cursor-ring" ref={ringRef} aria-hidden="true">
      <span className="cursor-ring__label" ref={labelRef} />
    </div>
  );
}
