import { gsap } from "./gsap";

// ─── Réglages de la page redimensionnable (« Développement ») ───────
// Clic sur Ordinateur, Tablette ou Mobile : la page glisse jusqu'à cette largeur.
const SLIDE = { duration: 0.9, ease: "expo.out" };

// À l'ouverture, un aller-retour vers le mobile montre que ça se manipule.
const TOUR_DELAY = 1.3;
const TOUR = { duration: 1.4, ease: "power3.inOut" };
// Pause sur la version mobile avant de revenir.
const TOUR_HOLD = 0.7;
// ────────────────────────────────────────────────────────────────────

/** Largeur simulée de la page, en px. Les fonctions l'animent, `onUpdate` l'applique. */
export type PageSize = { width: number };

export function slideTo(size: PageSize, width: number, onUpdate: () => void) {
  return gsap.to(size, { width, ...SLIDE, onUpdate, overwrite: true });
}

export function tour(size: PageSize, min: number, max: number, onUpdate: () => void) {
  return gsap
    .timeline({ delay: TOUR_DELAY, onUpdate })
    .to(size, { width: min, ...TOUR })
    .to(size, { width: max, ...TOUR }, `+=${TOUR_HOLD}`);
}
