import { gsap } from "./gsap";

// ─── Réglages de l'entrée de page ───────────────────────────────────
// Écart entre deux blocs : une cascade légère, pas un effet appuyé.
const STAGGER = 0.06;
// Montée : distance (px), durée et courbe. Subtile mais longue, le contenu continue de se poser.
const Y = 16;
const DURATION = 1.2;
const EASE = "expo.out";
// Fondu : court, le contenu est lisible tout de suite.
const FADE = 0.6;

// Textes manuscrits (Caveat) : un peu après, plus doux, l'un après l'autre.
const HAND_AT = 0.5;
const HAND_Y = 10;
const HAND_STAGGER = 0.12;
// ────────────────────────────────────────────────────────────────────

/** Prépare l'entrée du contenu (caché) et retourne la timeline en pause, à lancer avec play(). */
export function pageReveal(groups: HTMLElement[], items: HTMLElement[], hand: HTMLElement[]) {
  // Les conteneurs deviennent visibles, ce sont leurs enfants qui s'animent.
  gsap.set(groups, { opacity: 1 });
  // transition: none pendant l'entrée : une transition CSS (ex. survol du bouton) ferait un
  // flash et lisserait les valeurs de GSAP. Rétablie à la fin.
  gsap.set(items, { opacity: 0, y: Y, transition: "none" });
  gsap.set(hand, { opacity: 0, y: HAND_Y });

  return gsap
    .timeline({
      paused: true,
      onComplete: () => gsap.set(items, { clearProps: "transition" }),
    })
    .to(items, { opacity: 1, duration: FADE, ease: "power1.out", stagger: STAGGER }, 0)
    .to(items, { y: 0, duration: DURATION, ease: EASE, stagger: STAGGER }, 0)
    .to(hand, { opacity: 1, duration: 0.4, ease: "power1.out", stagger: HAND_STAGGER }, HAND_AT)
    .to(hand, { y: 0, duration: 1, ease: "power3.out", stagger: HAND_STAGGER }, HAND_AT);
}

/** Mouvement réduit : tout est visible, sans animation. */
export function showPage(elements: HTMLElement[]) {
  gsap.set(elements, { opacity: 1 });
}
