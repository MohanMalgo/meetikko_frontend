import { useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useIsTouch, useReducedMotion } from '@/hooks/useMediaQuery';

/**
 * Magnetic wrapper: the element drifts toward the cursor within `strength` px
 * and its inner content drifts a little further, which reads as parallax depth
 * rather than a flat slide. Also feeds --mx/--my to the .btn glow gradient.
 */
export function MagneticButton({
  as: Tag = 'button',
  children,
  className = 'btn',
  strength = 26,
  innerStrength = 12,
  ...rest
}) {
  const ref = useRef(null);
  const innerRef = useRef(null);
  const touch = useIsTouch();
  const reduced = useReducedMotion();

  useIsomorphicLayoutEffect(() => {
    if (touch || reduced) return undefined;
    const el = ref.current;
    const inner = innerRef.current;
    if (!el) return undefined;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'elastic.out(1, 0.45)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'elastic.out(1, 0.45)' });
    const xIn = inner ? gsap.quickTo(inner, 'x', { duration: 0.85, ease: 'elastic.out(1, 0.4)' }) : null;
    const yIn = inner ? gsap.quickTo(inner, 'y', { duration: 0.85, ease: 'elastic.out(1, 0.4)' }) : null;

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      xTo(dx * strength);
      yTo(dy * strength);
      xIn?.(dx * innerStrength);
      yIn?.(dy * innerStrength);
      el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      el.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
    };

    const onLeave = () => { xTo(0); yTo(0); xIn?.(0); yIn?.(0); };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      gsap.killTweensOf([el, inner]);
    };
  }, [touch, reduced, strength, innerStrength]);

  return (
    <Tag ref={ref} className={className} {...rest}>
      <span ref={innerRef} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.7rem' }}>
        {children}
      </span>
    </Tag>
  );
}
