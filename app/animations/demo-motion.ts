import { gsap } from "./gsap";

// ─── Réglages de la démonstration « Animations » ────────────────────
// Durée totale, la même des deux côtés : seul le réglage change, sinon la comparaison triche.
const DURATION = 1.4;
// Pause entre la gauche et la droite : on regarde l'une, puis l'autre.
const PAUSE = 0.35;
// Attente avant la première lecture : le panneau finit de monter.
const FIRST_DELAY = 0.7;
// Vitesse du bouton « Au ralenti ». 0.5 = deux fois plus lent.
const SLOW = 0.4;

// À gauche, tel quel : tout bouge d'un bloc, à vitesse constante.
// Pas plus de 24 : au-delà, le texte passe sur la phrase du dessous.
const PLAIN_Y = 24;
const PLAIN_EASE = "none";

// À droite, réglé : départ rapide, arrivée en douceur.
const TUNED_EASE = "expo.out";
// L'image est un peu zoomée au départ, puis se pose dans son cadre.
const IMAGE_SCALE = 1.25;
// Moment où le texte commence à monter, puis écart entre deux lignes.
const TEXT_AT = 0.2;
const TEXT_STAGGER = 0.1;
// ────────────────────────────────────────────────────────────────────

/**
 * Le même contenu animé deux fois, la gauche puis la droite. Retourne la timeline en pause, contenu caché.
 * `root` contient [data-plain] (le bloc de gauche) et, à droite, [data-frame] (le cadre),
 * [data-image] et les [data-line] (lignes de texte, chacune dans un masque).
 */
export function serviceDemo(root: HTMLElement) {
  const q = gsap.utils.selector(root);
  const lines = q("[data-line]");
  // Départ du côté droit, quand le gauche a fini.
  const right = DURATION + PAUSE;
  // Les lignes finissent en même temps que le reste.
  const lineDuration = DURATION - TEXT_AT - TEXT_STAGGER * (lines.length - 1);

  return (
    gsap
      .timeline({ paused: true })
      .fromTo(q("[data-plain]"), { opacity: 0, y: PLAIN_Y }, { opacity: 1, y: 0, duration: DURATION, ease: PLAIN_EASE }, 0)
      // Le cadre s'ouvre de bas en haut pendant que l'image se pose.
      .fromTo(q("[data-frame]"), { clipPath: "inset(100% 0% 0% 0% round 8px)" }, { clipPath: "inset(0% 0% 0% 0% round 8px)", duration: DURATION, ease: TUNED_EASE }, right)
      .fromTo(q("[data-image]"), { scale: IMAGE_SCALE }, { scale: 1, duration: DURATION, ease: TUNED_EASE }, right)
      .fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: lineDuration, ease: TUNED_EASE, stagger: TEXT_STAGGER }, right + TEXT_AT)
  );
}

/** Première lecture, à l'ouverture du panneau. */
export function playFirst(tl: gsap.core.Timeline) {
  return gsap.delayedCall(FIRST_DELAY, () => tl.play());
}

/** Rejoue depuis le début, à vitesse normale ou au ralenti. */
export function replay(tl: gsap.core.Timeline, slow: boolean) {
  tl.timeScale(slow ? SLOW : 1).restart();
}
