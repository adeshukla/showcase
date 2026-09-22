import type gsapType from 'gsap';
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger';

/**
 * GSAP + ScrollTrigger, imported on demand and registered once.
 *
 * Nothing on this site imports GSAP statically. Measured on /verso: with GSAP,
 * SplitText and Motion in the route's initial chunks, Lighthouse's simulated
 * LCP went from 2.47 s to 3.16 s — the observed LCP was 0.29 s, but every byte
 * requested before first paint is counted against it on the mobile profile.
 * Loading GSAP from an effect puts it after hydration, which is after LCP.
 *
 * The cost is that a scene cannot start until the chunk has arrived. Every
 * scene here already renders its complete final state from the server, so the
 * wait is invisible: the page is finished, and the motion joins it.
 * docs/DECISIONS.md, 2026-09-22.
 */

export interface GsapKit {
  gsap: typeof gsapType;
  ScrollTrigger: typeof ScrollTriggerType;
}

let kit: Promise<GsapKit> | undefined;

export function loadGsap(): Promise<GsapKit> {
  kit ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
    ([{ default: gsap }, { ScrollTrigger }]) => {
      gsap.registerPlugin(ScrollTrigger);
      // A mobile URL bar collapsing changes the viewport height on almost every
      // change of scroll direction. Left alone, ScrollTrigger treats each one as
      // a resize, refreshes, and every pin on the page jumps under the thumb.
      ScrollTrigger.config({ ignoreMobileResize: true });
      return { gsap, ScrollTrigger };
    },
  );
  return kit;
}
