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
    let items = groups.flatMap((g) => Array.from(g.children) as HTMLElement[]);
    let hand = gsap.utils.toArray<HTMLElement>("[data-reveal-hand]");
    if (!items.length && !hand.length) return;

    if (prefersReducedMotion()) {
      showPage([...groups, ...hand]);
      return;
    }

    let main: HTMLElement | null = null;
    // Entrée ASCII en cours (voir Loader.tsx) : le logo est déjà à sa place pendant l'entrée, et la
    // photo de profil est posée par l'entrée elle-même. Seul le reste de la page s'anime ici.
    if (!document.documentElement.hasAttribute("data-loader-seen")) {
      const logo = items.filter((el) => el.matches("[data-logo]"));
      const avatar = gsap.utils.toArray<HTMLElement>("[data-entry-avatar]");
      const studio = hand.filter((el) => el.closest("[data-logo]"));
      items = items
        .flatMap((el) => (el.matches("[data-entry-row]") ? (Array.from(el.children) as HTMLElement[]) : el))
        .filter((el) => !logo.includes(el) && !avatar.includes(el));
      hand = hand.filter((el) => !studio.includes(el));
      gsap.set([...logo, ...studio], { opacity: 1 });
      gsap.set(avatar, { opacity: 0 });
      // La page attend derrière l'entrée : ni clavier, ni lecteur d'écran avant qu'elle apparaisse.
      main = document.querySelector("main");
      if (main) main.inert = true;
    }
    const tl = pageReveal(groups, items, hand);
    const release = () => {
      if (main) main.inert = false;
    };
    const unsubscribe = onReveal(() => {
      release();
      tl.play();
    });
    return () => {
      unsubscribe();
      release();
    };
  });

  return null;
}
