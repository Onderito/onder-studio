import { gsap } from "./gsap";

// ─── Réglages de la planche « Design » ──────────────────────────────
// Attente avant de commencer : le panneau finit de monter.
const DELAY = 0.6;
// Ouverture de chaque case. Plus long = plus ample.
const DURATION = 1.4;
const EASE = "expo.out";
// Écart entre les couleurs, la typographie et la page.
const STAGGER = 0.3;
// Zoom de départ du contenu, qui se pose dans sa case.
const SCALE = 1.2;
// ────────────────────────────────────────────────────────────────────

/** Les trois cases s'ouvrent de bas en haut, dans l'ordre où le projet se construit. */
export function designBoard(root: HTMLElement) {
  const q = gsap.utils.selector(root);
  return gsap
    .timeline({ delay: DELAY })
    .fromTo(
      q("[data-tile]"),
      { clipPath: "inset(100% 0% 0% 0% round 8px)" },
      { clipPath: "inset(0% 0% 0% 0% round 8px)", duration: DURATION, ease: EASE, stagger: STAGGER },
      0,
    )
    .fromTo(q("[data-tile-content]"), { scale: SCALE }, { scale: 1, duration: DURATION, ease: EASE, stagger: STAGGER }, 0);
}
