import { gsap } from "./gsap";
import { writeStudio } from "./write-studio";

// « Studio. » s'efface : durée du fondu.
const FADE = 0.25;
// Puis se réécrit au stylo. Plus court = signature rapide.
const WRITE_DURATION = 1;

/** Survol du logo : « Studio. » s'efface puis se réécrit. « Önder » ne bouge pas. */
export function rewriteLogo(studio: Element, pens: SVGPathElement[]) {
  return gsap
    .timeline()
    .to(studio, { opacity: 0, duration: FADE, ease: "power1.out" })
    .set(pens, { visibility: "hidden" })
    .set(studio, { opacity: 1 })
    .to(writeStudio(pens), { progress: 1, duration: WRITE_DURATION, ease: "power1.inOut" });
}
