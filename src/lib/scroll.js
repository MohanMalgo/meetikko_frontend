/** Single source of scroll truth for rAF loops — avoids per-frame layout reads. */
export const scrollState = { y: 0, velocity: 0, progress: 0, direction: 1 };

export function updateScroll({ scroll = 0, velocity = 0, progress = 0, direction = 1 }) {
  scrollState.y = scroll;
  scrollState.velocity = velocity;
  scrollState.progress = progress;
  scrollState.direction = direction || 1;
}
