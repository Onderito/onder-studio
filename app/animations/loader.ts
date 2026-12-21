import { gsap } from "./gsap";
import { writeStudio } from "./write-studio";

// ─── Réglages de l'arrivée ──────────────────────────────────────────
// Attente sur le bleu avant le départ, en secondes.

// « Önder » : départ des lettres, en % de leur hauteur de ligne.
// 100 = elles montent du bas, -100 = elles descendent du haut.
const Y_PERCENT = 100;
// Durée de montée d'une lettre. Plus court = plus nerveux, plus long = plus posé.
const DURATION = 1.4;
// Courbe de la montée. power4.out = part vite, puis se pose longuement.
const EASE = "expo.out";
// Écart entre deux lettres. 0 = le mot monte d'un bloc, 0.1 = lettre après lettre.
const STAGGER = 0.04;

// « Studio. » : moment où le stylo commence, et durée de l'écriture.
const WRITE_AT = 0.75;
const WRITE_DURATION = 0.8;

// Temps de lecture du logo complet avant la sortie.
const HOLD = 0.4;

// Sortie : le bleu se resserre sur la colonne, puis s'ouvre au centre.
const NARROW_DURATION = 0.8;
const OPEN_DURATION = 0.9;
const EXIT_EASE = "power3.inOut";
// La page entre quand le bleu est déjà presque ouvert (secondes après le début de l'ouverture).
const REVEAL_AT = 0.6;
// ────────────────────────────────────────────────────────────────────

/** Joue le loader en entier. `column` : la colonne de la page, si ses lignes guides sont visibles. */
export function playLoader(
  el: HTMLElement,
  {
    column,
    onReveal,
    onComplete,
  }: {
    column: { left: number; right: number } | null;
    /** La page peut apparaître (pendant la sortie). */
    onReveal: () => void;
    onComplete: () => void;
  },
) {
  const letters = gsap.utils.toArray<HTMLElement>("[data-letter]", el);
  const pens = gsap.utils.toArray<SVGPathElement>("[data-pen]", el);
  const mask = el.querySelector("[data-onder]");
  const content = el.querySelector("[data-content]");

  const tl = gsap
    .timeline({ onComplete })
    // 1. « Önder » sort de son masque, lettre par lettre. Pas de fondu : le masque cache déjà les lettres.
    .set(mask, { opacity: 1 })
    .fromTo(
      letters,
      { yPercent: Y_PERCENT },
      { yPercent: 0, duration: DURATION, ease: EASE, stagger: STAGGER },
    )
    // 2. « Studio. » s'écrit au stylo, qui démarre et finit en douceur.
    .to(
      writeStudio(pens),
      { progress: 1, duration: WRITE_DURATION, ease: "power1.inOut" },
      WRITE_AT,
    )
    // On remet la page en haut avant la sortie (le navigateur restaure le scroll après coup).
    .call(() => window.scrollTo(0, 0), undefined, `+=${HOLD}`);

  // 3. Sortie. Mobile (pas de lignes guides) : simple fondu, textes immobiles.
  if (!column) {
    return tl
      .to(el, { opacity: 0, duration: 0.5, ease: "power2.in" })
      .call(onReveal, undefined, "<0.3");
  }

  // Grand écran : le fond bleu devient les deux lignes guides de la colonne. Il est découpé par
  // un polygone : un rectangle extérieur (l → r) percé d'un trou intérieur (hl → hr). En fin de
  // course, il ne reste que deux bandes de 1px, pile sur les lignes pointillées de la page.
  const mid = (column.left + column.right) / 2;
  const clip = { l: 0, r: window.innerWidth, hl: mid, hr: mid };
  const applyClip = () => {
    el.style.clipPath =
      `polygon(evenodd, ${clip.l}px 0, ${clip.r}px 0, ${clip.r}px 100%, ${clip.l}px 100%, ${clip.l}px 0, ` +
      `${clip.hl}px 0, ${clip.hl}px 100%, ${clip.hr}px 100%, ${clip.hr}px 0, ${clip.hl}px 0)`;
  };

  return (
    tl
      // a. Le bleu se resserre sur la largeur de la colonne.
      .to(clip, {
        l: column.left,
        r: column.right,
        duration: NARROW_DURATION,
        ease: EXIT_EASE,
        onUpdate: applyClip,
      })
      // b. Les textes s'effacent sur place pendant la fin du resserrement…
      .to(content, { opacity: 0, duration: 0.4, ease: "power2.in" }, "-=0.35")
      // …puis le bleu s'ouvre au centre (après le fondu, pour ne pas couper les textes).
      .to(clip, {
        hl: column.left + 1,
        hr: column.right - 1,
        duration: OPEN_DURATION,
        ease: EXIT_EASE,
        onUpdate: applyClip,
      })
      .call(onReveal, undefined, `<${REVEAL_AT}`)
      // c. Les deux bandes pleines laissent place aux lignes pointillées de la page.
      .to(el, { opacity: 0, duration: 0.4, ease: "power1.out" })
  );
}
