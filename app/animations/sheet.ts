import { gsap } from "./gsap";

// ─── Réglages du panneau ──────────────────────────────────────────
/** Durée d'ouverture. Plus long = plus ample. */
const OPEN = 0.9;
/** Durée de fermeture : toujours plus courte que l'ouverture. */
const CLOSE = 0.5;
/** Moment où le contenu commence à entrer, puis écart entre deux blocs. */
const CONTENT_AT = 0.2;
const STAGGER = 0.06;
/** Fermeture : moment où le voile commence à s'effacer. */
const FADE_AT = 0.2;

/** Passage d'un panneau à l'autre : le nouveau monte un peu après que l'ancien commence à descendre. */
export const SWAP_DELAY = 0.25;

const OPEN_EASE = "expo.out";
const CLOSE_EASE = "power3.in";
// Voile derrière le panneau.
const VEIL_IN = { opacity: 1, duration: 0.4, ease: "power1.out" };
const VEIL_OUT = { opacity: 0, duration: 0.3, ease: "power1.out" };
// ────────────────────────────────────────────────────────────────────

// Position fermée : le panneau est entièrement sous l'écran.
const HIDDEN = { yPercent: 100 };

const partsOf = (dialog: HTMLElement) => ({
  panel: dialog.querySelector<HTMLElement>("[data-sheet-panel]"),
  veil: dialog.querySelector<HTMLElement>("[data-sheet-overlay]"),
  items: dialog.querySelectorAll<HTMLElement>("[data-sheet-item]"),
});

export function openSheet(dialog: HTMLElement) {
  const { panel, veil, items } = partsOf(dialog);
  // transition: none pendant l'entrée : la transition CSS du bouton ferait un flash.
  gsap.set(items, { transition: "none" });
  return (
    gsap
      .timeline({ onComplete: () => gsap.set(items, { clearProps: "transition" }) })
      .fromTo(veil, { opacity: 0 }, VEIL_IN, 0)
      .fromTo(panel, HIDDEN, { yPercent: 0, duration: OPEN, ease: OPEN_EASE }, 0)
      // Contenu : même entrée que la page (légère montée), dans l'ordre de lecture.
      .fromTo(items, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.out", stagger: STAGGER }, CONTENT_AT)
      .fromTo(items, { y: 16 }, { y: 0, duration: 1.2, ease: "expo.out", stagger: STAGGER }, CONTENT_AT)
  );
}

export function closeSheet(dialog: HTMLElement, onComplete: () => void) {
  const { panel, veil } = partsOf(dialog);
  return gsap
    .timeline({ onComplete })
    .to(panel, { ...HIDDEN, duration: CLOSE, ease: CLOSE_EASE }, 0)
    .to(veil, VEIL_OUT, FADE_AT);
}

/** Remet le panneau à zéro, prêt pour la prochaine ouverture. */
export function resetSheet(dialog: HTMLElement) {
  const { panel, veil, items } = partsOf(dialog);
  const all = [panel, veil, ...items];
  gsap.killTweensOf(all);
  gsap.set(all, { clearProps: "all" });
}

// --- Glisser le panneau vers le bas.

/** Le panneau est saisi : on arrête ce qui bougeait. */
export function grabSheet(dialog: HTMLElement) {
  const { panel, veil } = partsOf(dialog);
  gsap.killTweensOf([panel, veil]);
}

/** Le panneau suit le geste (y en px), le voile s'éclaircit à mesure qu'il descend. */
export function dragSheet(dialog: HTMLElement, y: number) {
  const { panel, veil } = partsOf(dialog);
  if (!panel) return;
  gsap.set(panel, { y });
  gsap.set(veil, { opacity: 1 - Math.max(0, y) / panel.offsetHeight });
}

/** Distance dont le panneau est descendu, en px. */
export const sheetOffset = (dialog: HTMLElement) => Number(gsap.getProperty(partsOf(dialog).panel, "y"));

/** Relâché trop tôt : il remonte à sa place. */
export function settleSheet(dialog: HTMLElement) {
  const { panel, veil } = partsOf(dialog);
  return gsap.timeline().to(panel, { y: 0, duration: 0.6, ease: "expo.out" }, 0).to(veil, VEIL_IN, 0);
}

/** Relâché assez bas ou assez vite : il se ferme dans l'élan du geste. */
export function throwSheet(dialog: HTMLElement, onComplete: () => void) {
  const { panel, veil } = partsOf(dialog);
  return gsap
    .timeline({ onComplete })
    .to(panel, { y: panel?.offsetHeight ?? 0, duration: 0.35, ease: "power2.out" }, 0)
    .to(veil, VEIL_OUT, 0);
}
