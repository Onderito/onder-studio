import { gsap } from "./gsap";

// Glissement d'une ligne à l'autre : rapide, posé en douceur.
const SLIDE = { duration: 0.35, ease: "power3.out" };
// Apparition sur la première ligne, et disparition en quittant la liste.
const SHOW = { duration: 0.2, ease: "power1.out" };
const HIDE = { duration: 0.25, ease: "power1.out" };

type Place = { y: number; height: number };

/** La barre apparaît sur place, sans glisser depuis son ancienne position. */
export function showBar(bar: HTMLElement, place: Place) {
  gsap.set(bar, place);
  return gsap.to(bar, { opacity: 1, ...SHOW, overwrite: "auto" });
}

/** La barre glisse vers la ligne survolée. */
export function slideBar(bar: HTMLElement, place: Place) {
  return gsap.to(bar, { ...place, opacity: 1, ...SLIDE, overwrite: "auto" });
}

export function hideBar(bar: HTMLElement) {
  return gsap.to(bar, { opacity: 0, ...HIDE, overwrite: "auto" });
}
