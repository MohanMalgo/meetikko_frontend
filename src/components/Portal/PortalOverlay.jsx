import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { startLenis, stopLenis } from '@/hooks/useLenis';
import './PortalOverlay.css';

/**
 * The click transition: a circle opens from wherever the CTA was and becomes the
 * whole viewport. Clip-path keeps it on the compositor, so it stays smooth even
 * with ten canvases still alive behind it.
 */
export function PortalOverlay({ open, origin, onClose }) {
  const rootRef = useRef(null);
  const closeRef = useRef(null);
  const openedOnce = useRef(false);
  const reduced = useReducedMotion();

  /**
   * Tweens are managed by hand rather than through gsap.context here: reverting a
   * context on close would snap the clip-path back before the closing animation
   * had a chance to play.
   */
  useIsomorphicLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;

    const ring = el.querySelectorAll('.portal__ring');
    const items = el.querySelectorAll('.portal__in > *');
    const x = origin?.x ?? window.innerWidth / 2;
    const y = origin?.y ?? window.innerHeight / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    gsap.killTweensOf([el, ring, items]);

    if (open) {
      gsap.set(el, { autoAlpha: 1, pointerEvents: 'auto' });
      if (reduced) {
        gsap.set(el, { clipPath: 'circle(150% at 50% 50%)' });
        gsap.set(items, { opacity: 1, y: 0 });
        gsap.set(ring, { opacity: 1, scale: 1 });
      } else {
        gsap
          .timeline({ defaults: { ease: 'expo.out' } })
          .fromTo(
            el,
            { clipPath: `circle(0px at ${x}px ${y}px)` },
            { clipPath: `circle(${radius}px at ${x}px ${y}px)`, duration: 1.1 }
          )
          .fromTo(ring, { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.4 }, 0.1)
          .fromTo(items, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0.35);
      }
    } else if (openedOnce.current) {
      gsap.set(el, { pointerEvents: 'none' });
      gsap
        .timeline({
          defaults: { ease: 'power3.inOut' },
          onComplete: () => gsap.set(el, { autoAlpha: 0 }),
        })
        .to(items, { opacity: 0, y: -18, duration: 0.35, stagger: 0.04 }, 0)
        .to(el, { clipPath: `circle(0px at ${x}px ${y}px)`, duration: 0.75 }, 0.1);
    } else {
      gsap.set(el, { autoAlpha: 0, pointerEvents: 'none' });
    }

    if (open) openedOnce.current = true;

    return () => gsap.killTweensOf([el, ring, items]);
  }, [open, origin, reduced]);

  useEffect(() => {
    if (!open) { startLenis(); return undefined; }
    stopLenis();
    document.body.classList.add('is-locked');
    closeRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.classList.remove('is-locked');
      startLenis();
    };
  }, [open, onClose]);

  return (
    <div
      className="portal"
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="You are on the signal list"
      aria-hidden={!open}
      {...(open ? {} : { inert: true })}
    >
      <span className="portal__ring" aria-hidden="true" />
      <span className="portal__ring portal__ring--2" aria-hidden="true" />

      <button className="portal__close" type="button" onClick={onClose} ref={closeRef} aria-label="Close">
        <X size={16} strokeWidth={1.5} aria-hidden="true" />
      </button>

      <div className="portal__in">
        <p className="micro">Signal received</p>
        <h2>
          You&rsquo;re early
          <em>and that is the best time to arrive</em>
        </h2>
        <p className="portal__body">
          Meetikko opens by invitation. We let people in slowly, in small groups,
          so the first conversations are worth having.
        </p>
        <button className="btn" type="button" onClick={onClose}>
          Back to the signal
        </button>
      </div>
    </div>
  );
}
