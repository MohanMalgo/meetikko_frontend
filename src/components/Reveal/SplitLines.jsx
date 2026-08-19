import { useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from '@/hooks/useIsomorphicLayoutEffect';
import { useReducedMotion } from '@/hooks/useMediaQuery';

/**
 * Editorial line reveal. Each line sits in an overflow-hidden mask so the
 * inner span can rise from below the baseline — the masking is what makes it
 * read as type emerging from darkness rather than a plain fade.
 *
 * `mode="chars"` additionally splits into per-character spans (hero only —
 * it is heavier and only earns its cost at display size).
 * `manual` opts out of the built-in ScrollTrigger so a parent master timeline
 * can drive the same elements.
 */
export function SplitLines({
  lines,
  as: Tag = 'h2',
  className = 'title',
  mode = 'lines',
  stagger = 0.09,
  delay = 0,
  duration = 1.15,
  manual = false,
  start = 'top 82%',
  lineClassName = '',
  ...rest
}) {
  const ref = useRef(null);
  const reduced = useReducedMotion();

  useIsomorphicLayoutEffect(() => {
    if (manual || reduced) return undefined;
    const el = ref.current;
    if (!el) return undefined;

    const ctx = gsap.context(() => {
      const targets = mode === 'chars' ? el.querySelectorAll('.char') : el.querySelectorAll('.line-inner');
      gsap.set(targets, { yPercent: 118, opacity: 0 });
      gsap.to(targets, {
        yPercent: 0,
        opacity: 1,
        duration,
        delay,
        stagger: mode === 'chars' ? stagger * 0.18 : stagger,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start, once: true },
      });
    }, ref);

    return () => ctx.revert();
  }, [manual, reduced, mode, stagger, delay, duration, start]);

  return (
    <Tag ref={ref} className={className} {...rest}>
      {lines.map((line, i) => (
        <span className={`line-mask ${lineClassName}`} key={`${line}-${i}`}>
          {mode === 'chars' ? (
            <span className="line-inner" aria-hidden="true">
              {Array.from(line).map((ch, j) => (
                <span
                  className="char"
                  key={j}
                  style={{ display: 'inline-block', whiteSpace: ch === ' ' ? 'pre' : 'normal' }}
                >
                  {ch}
                </span>
              ))}
            </span>
          ) : (
            <span className="line-inner">{line}</span>
          )}
        </span>
      ))}
      {mode === 'chars' && <span className="sr-only">{lines.join(' ')}</span>}
    </Tag>
  );
}
