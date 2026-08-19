import { useRef } from 'react';
import { ScrollTrigger } from '@/lib/gsap';
import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect';

/**
 * Returns a ref holding 0..1 progress of `targetRef` through the viewport.
 * Ref rather than state on purpose: canvas loops read it every frame and must
 * never cause a React render.
 */
export function useScrollProgress(targetRef, { start = 'top bottom', end = 'bottom top' } = {}) {
  const progress = useRef(0);

  useIsomorphicLayoutEffect(() => {
    const el = targetRef.current;
    if (!el) return undefined;
    const st = ScrollTrigger.create({
      trigger: el,
      start,
      end,
      onUpdate: (self) => { progress.current = self.progress; },
      onRefresh: (self) => { progress.current = self.progress; },
    });
    return () => st.kill();
  }, [start, end]);

  return progress;
}
