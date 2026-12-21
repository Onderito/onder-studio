"use client";

import { gsap, prefersReducedMotion, useGSAP } from "../animations/gsap";
import { pageReveal, showPage } from "../animations/page-reveal";
import { onReveal } from "../animations/reveal-signal";

/**
 * Entrée du contenu : chaque bloc (logo, profil, paragraphes, listes…) apparaît dans l'ordre de
 * lecture, puis les textes manuscrits [data-reveal-hand]. Réglages dans animations/page-reveal.ts.
 *
 * Les blocs sont les enfants directs des éléments [data-reveal] (header, sections).
 * Tout est caché en CSS avant l'hydratation (voir globals.css).
 */
export default function PageReveal() {
  // Pas de ref ici : la page est rendue côté serveur, on retrouve ses blocs par leur attribut.
  useGSAP(() => {
    const groups = gsap.utils.toArray<HTMLElement>("[data-reveal]");
    const items = groups.flatMap((g) => Array.from(g.children) as HTMLElement[]);
    const hand = gsap.utils.toArray<HTMLElement>("[data-reveal-hand]");
    if (!items.length && !hand.length) return;

    if (prefersReducedMotion()) {
      showPage([...groups, ...hand]);
      return;
    }
    const tl = pageReveal(groups, items, hand);
    return onReveal(() => tl.play());
  });

  return null;
}
