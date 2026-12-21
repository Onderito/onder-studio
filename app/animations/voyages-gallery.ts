import { gsap } from "./gsap";

// ─── Réglages de l'entrée en galerie ────────────────────────────────
// Zoom de départ de la toile. 1 = pas de dézoom.
const ZOOM = 1.8;
// Photos resserrées vers le centre au départ. 0 = déjà en place, 1 = toutes empilées au centre.
const GATHER = 0.45;
const DURATION = 1.6;
const EASE = "expo.out";
// Les photos proches du centre se placent en premier : retard maximal, en secondes.
const MAX_DELAY = 0.25;

// Téléphone (grille) : montée en fondu des photos visibles.
const GRID = { y: 24, duration: 0.9, ease: "expo.out", stagger: 0.05 };
// ────────────────────────────────────────────────────────────────────

type Box = { x: number; y: number; w: number; h: number };

/** La toile se dézoome depuis `origin` et chaque photo glisse à sa place. */
export function galleryIn(
  canvas: HTMLElement,
  photos: HTMLElement[],
  layout: Box[],
  origin: { x: number; y: number },
) {
  gsap.set(canvas, { transformOrigin: `${origin.x}px ${origin.y}px` });
  gsap.fromTo(canvas, { scale: ZOOM }, { scale: 1, duration: DURATION, ease: EASE });
  photos.forEach((photo, i) => {
    const p = layout[i];
    gsap.fromTo(
      photo,
      {
        x: (origin.x - (p.x + p.w / 2)) * GATHER,
        y: (origin.y - (p.y + p.h / 2)) * GATHER,
        opacity: 0,
      },
      {
        x: 0,
        y: 0,
        opacity: 1,
        duration: DURATION,
        ease: EASE,
        delay: Math.min(MAX_DELAY, Math.hypot(origin.x - p.x, origin.y - p.y) / 6000),
      },
    );
  });
}

/** Téléphone : les photos à l'écran montent en fondu, l'une après l'autre. */
export function gridIn(photos: HTMLElement[]) {
  const { y, ...timing } = GRID;
  return gsap.fromTo(photos, { opacity: 0, y }, { opacity: 1, y: 0, ...timing, clearProps: "opacity,transform" });
}
