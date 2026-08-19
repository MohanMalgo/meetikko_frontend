import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// One global default so every timeline shares the same motion signature.
gsap.defaults({ ease: 'power3.out', duration: 1 });

// ScrollTrigger reads scroll position from Lenis (wired in useLenis) — telling it
// not to auto-refresh on every resize event avoids thrash on mobile URL-bar resize.
// ignoreMobileResize stops the mobile URL bar from re-running every pin calculation,
// while a real resize still refreshes.
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };
