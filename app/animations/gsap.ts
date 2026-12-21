import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

/*
 * Point d'entrée unique de GSAP : partout ailleurs, importer depuis ce fichier.
 *
 * Organisation :
 * - animations/ : ce qui bouge. Des fonctions pures, qui reçoivent des éléments et retournent
 *   l'animation. Les réglages (durée, ease, stagger) sont en haut de chaque fichier.
 * - components/ : quand ça bouge. Le HTML, les useRef, et useGSAP qui appelle ces fonctions et
 *   nettoie tout seul au démontage. Dans un clic ou un survol, passer par contextSafe.
 */
export { gsap, useGSAP };

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
