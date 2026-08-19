import { useEffect, useRef } from 'react';
import { dampPointer } from '@/lib/pointer';

const DPR_CAP = 2;

/**
 * Canvas driver used by every visual in the site.
 *
 * - sizes the backing store to devicePixelRatio (capped at 2) via ResizeObserver
 * - runs a single rAF loop and hands the draw fn a stable `env`
 * - suspends the loop when the canvas scrolls far outside the viewport, and when
 *   the tab is hidden, so ten canvases never animate at once
 * - under prefers-reduced-motion it paints exactly one static frame
 *
 * `draw(ctx, env)` where env = { w, h, dpr, t, dt, frame, reduced }
 */
export function useCanvas2D(draw, options = {}) {
  const { rootMargin = '35% 0px', reduced = false, deps = [] } = options;
  const canvasRef = useRef(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
    if (!ctx) return undefined;

    const env = { w: 0, h: 0, dpr: 1, t: 0, dt: 0, frame: 0, reduced };
    let raf = 0;
    let last = 0;
    let running = false;
    let inView = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(DPR_CAP, window.devicePixelRatio || 1);
      if (canvas.width === w * dpr && canvas.height === h * dpr) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      env.w = w;
      env.h = h;
      env.dpr = dpr;
      renderOnce();
    };

    const paint = (nowMs) => {
      const now = nowMs / 1000;
      env.dt = last ? Math.min(0.05, now - last) : 0.016;
      last = now;
      env.t += env.dt;
      env.frame += 1;
      dampPointer(env.dt);
      ctx.setTransform(env.dpr, 0, 0, env.dpr, 0, 0);
      ctx.clearRect(0, 0, env.w, env.h);
      drawRef.current(ctx, env);
    };

    const renderOnce = () => {
      if (!env.w) return;
      paint(performance.now());
    };

    const loop = (now) => {
      paint(now);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || reduced) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(loop);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !document.hidden) start();
        else stop();
      },
      { rootMargin }
    );
    io.observe(canvas);

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (inView) start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    resize();
    if (reduced) renderOnce();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, rootMargin, ...deps]);

  return canvasRef;
}
