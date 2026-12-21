import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { gsap } from "./gsap";

gsap.registerPlugin(DrawSVGPlugin);

// Vitesse du stylo, en unités du tracé par seconde. Plus haut = écriture plus rapide.
const SPEED = 100;
// Temps où le stylo se lève entre deux gestes, en secondes.
const LIFT = 0.03;

/**
 * « Studio. » écrit au stylo, geste après geste, à vitesse constante (la durée d'un geste suit
 * sa longueur). La timeline est en pause : on anime son `progress` pour choisir durée et ease.
 */
export function writeStudio(pens: SVGPathElement[]) {
  const write = gsap.timeline({ paused: true });
  pens.forEach((pen, i) => {
    write
      .set(pen, { visibility: "visible", immediateRender: false }, i === 0 ? 0 : `+=${LIFT}`)
      .fromTo(
        pen,
        { drawSVG: "0%" },
        {
          drawSVG: "100%",
          duration: Math.max(pen.getTotalLength(), 6) / SPEED,
          ease: "none",
          immediateRender: false,
        },
      );
  });
  return write;
}
