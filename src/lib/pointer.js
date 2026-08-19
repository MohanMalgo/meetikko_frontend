/**
 * One global pointer listener for the whole page. Canvas loops and GSAP quickTo
 * setters read this object directly inside their own rAF frame, so nothing here
 * ever triggers a React render.
 */
export const pointer = {
  x: 0,          // viewport px
  y: 0,
  nx: 0,         // -1 .. 1 from viewport centre
  ny: 0,
  sx: 0,         // damped follower of nx
  sy: 0,
  active: false, // has the pointer ever moved (false on touch-first devices)
  down: false,
};

let bound = false;

const onMove = (e) => {
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.nx = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.ny = (e.clientY / window.innerHeight) * 2 - 1;
  pointer.active = true;
};

const onLeave = () => { pointer.active = false; };
const onDown = () => { pointer.down = true; };
const onUp = () => { pointer.down = false; };

export function bindPointer() {
  if (bound || typeof window === 'undefined') return () => {};
  bound = true;
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('pointerup', onUp, { passive: true });
  document.addEventListener('pointerleave', onLeave);
  return () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    document.removeEventListener('pointerleave', onLeave);
    bound = false;
  };
}

/** Called once per frame by the canvas driver so `sx/sy` trail the raw position. */
export function dampPointer(dt) {
  const k = 1 - Math.exp(-6 * dt);
  pointer.sx += (pointer.nx - pointer.sx) * k;
  pointer.sy += (pointer.ny - pointer.sy) * k;
}
