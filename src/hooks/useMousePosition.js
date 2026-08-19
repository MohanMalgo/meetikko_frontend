import { useEffect, useState } from 'react';
import { pointer } from '@/lib/pointer';

/**
 * Throttled-to-rAF React state version. Only for components that genuinely need
 * to re-render on pointer movement — canvases should read `pointer` directly.
 */
export function useMousePosition() {
  const [pos, setPos] = useState({ x: 0, y: 0, nx: 0, ny: 0 });

  useEffect(() => {
    let raf = 0;
    let queued = false;

    const flush = () => {
      queued = false;
      setPos({ x: pointer.x, y: pointer.y, nx: pointer.nx, ny: pointer.ny });
    };

    const onMove = () => {
      if (queued) return;
      queued = true;
      raf = requestAnimationFrame(flush);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return pos;
}
