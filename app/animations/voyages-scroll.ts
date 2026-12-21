import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { gsap } from "./gsap";

gsap.registerPlugin(ScrollToPlugin);

// ─── Réglages du mode défilement ────────────────────────────────────
/** Taille des photos qui ne sont pas au centre (602px sur 808 dans la maquette). */
export const INACTIVE_SCALE = 602 / 808;
// La photo qu'on quitte se referme en accélérant…
const CLOSE = { duration: 0.6, ease: "power3.in" };
// …puis la nouvelle s'ouvre. `delay` : temps où elles se croisent.
const OPEN = { duration: 1.3, ease: "expo.out", delay: 0.3 };
// Défilement guidé : un geste = une photo, quelle que soit la vitesse du scroll.
const SLIDE = { duration: 0.9, ease: "power3.inOut" };
// Légende : fondu avec une légère montée (px).
const CAPTION = { y: 8, duration: 0.6, ease: "power2.out" };
// ────────────────────────────────────────────────────────────────────

type Photos = (HTMLElement | null)[];

/** Place les photos à leur taille, sans animation. */
export function placePhotos(photos: Photos, active: number) {
  photos.forEach((el, i) => {
    if (el) gsap.set(el, { scale: i === active ? 1 : INACTIVE_SCALE });
  });
}

/** La photo active s'ouvre, celle qu'on quitte se referme. */
export function focusPhoto(photos: Photos, active: number) {
  photos.forEach((el, i) => {
    if (!el) return;
    if (i === active) {
      gsap.to(el, { ...OPEN, scale: 1, overwrite: true });
    } else if (gsap.getProperty(el, "scale") !== INACTIVE_SCALE) {
      gsap.to(el, { ...CLOSE, scale: INACTIVE_SCALE, overwrite: true });
    }
  });
}

/**
 * Amène la page à la position y. À ne pas lancer dans un contexte useGSAP : au démontage, son
 * annulation ferait revenir la page à sa position de départ. Voir stopSlide.
 */
export function slideTo(
  y: number,
  { instant, onComplete, onInterrupt }: { instant: boolean; onComplete: () => void; onInterrupt: () => void },
) {
  return gsap.to(window, {
    ...SLIDE,
    duration: instant ? 0 : SLIDE.duration,
    scrollTo: { y, autoKill: false },
    overwrite: true,
    onComplete,
    onInterrupt,
  });
}

export const stopSlide = () => gsap.killTweensOf(window);

export function captionIn(caption: HTMLElement) {
  return gsap.fromTo(
    caption,
    { opacity: 0, y: CAPTION.y },
    { opacity: 1, y: 0, duration: CAPTION.duration, ease: CAPTION.ease, overwrite: true },
  );
}
