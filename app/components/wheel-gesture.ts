/*
 * Détection des gestes de molette / trackpad pour le défilement guidé : un geste = un pas,
 * quelle que soit sa vitesse ou son inertie.
 *
 * - Un geste commence après une pause, à un changement de sens, ou quand l'amplitude repart
 *   nettement à la hausse pendant l'inertie (qui, elle, ne fait que décroître) : on compare
 *   au creux de l'inertie, pas à l'événement précédent, car un nouveau geste démarre petit.
 *   Cette hausse doit tenir deux événements de suite : un pic isolé n'est qu'un raté.
 * - Les amplitudes sont ramenées à une durée d'image (16 ms) : quand la page est occupée
 *   (animation, rendu), le navigateur fusionne plusieurs événements en un seul, plus gros,
 *   qui ressemblait à un nouveau geste et faisait défiler une photo « toute seule ».
 * - Il compte dès qu'il a cumulé GESTURE_MIN px ET qu'un événement atteint GESTURE_PEAK px :
 *   les premiers événements d'un trackpad sont minuscules (1-3 px), on les additionne ; mais
 *   un vrai geste accélère vite, alors que les miettes de fin d'inertie ne grossissent jamais.
 * - Un geste « franc » (GESTURE_STRONG) est signalé une seconde fois : pendant un défilement,
 *   seul un geste franc est gardé pour après (voir VoyagesScroll).
 */

/** Pause (ms) entre deux événements au-delà de laquelle c'est un nouveau geste. */
export const QUIET = 160;
/** Mouvement cumulé (px) à partir duquel un geste compte. */
export const GESTURE_MIN = 12;
/** Amplitude qu'au moins un événement du geste doit atteindre (px). */
export const GESTURE_PEAK = 4;
/** Amplitude d'un geste franc, volontaire (px par image). */
export const GESTURE_STRONG = 20;

export type GestureInfo = {
  /** Numéro du geste : les deux appels d'un même geste ont le même. */
  id: number;
  /** Le geste a atteint GESTURE_STRONG. */
  strong: boolean;
};

/**
 * onStep est appelé quand le geste compte, puis une seconde fois (strong: true) s'il devient
 * franc ensuite. À l'appelant de ne jouer qu'un pas par id.
 */
export function createWheelGesture(
  onStep: (dir: 1 | -1, info: GestureInfo) => void,
) {
  let lastT = -Infinity;
  let lastN = 0;
  let lastDir = 0;
  let decaying = 0; // événements consécutifs en baisse
  let inTail = false; // on est dans l'inertie d'un geste (au moins 3 baisses d'affilée)
  let trough = Infinity; // plus petite amplitude de l'inertie en cours
  let rising = 0; // événements consécutifs nettement au-dessus du creux
  let id = 0;
  let counted = false;
  let strong = false;
  let accum = 0;

  return (deltaY: number, now: number) => {
    const abs = Math.abs(deltaY);
    const dir = Math.sign(deltaY);
    if (!dir) return;
    const dt = now - lastT;
    // Amplitude par image de 16 ms (un événement fusionné couvre plusieurs images).
    const n = (abs * 16) / Math.min(100, Math.max(16, dt));
    rising = inTail && n > trough * 2 + 6 ? rising + 1 : 0;
    const fresh = dt > QUIET || dir !== lastDir || rising >= 2;
    decaying = n < lastN ? decaying + 1 : 0;
    if (fresh) {
      inTail = false;
      trough = Infinity;
      rising = 0;
    } else {
      if (decaying >= 3) inTail = true;
      if (inTail) trough = Math.min(trough, n);
    }
    lastT = now;
    lastN = n;
    lastDir = dir;
    if (fresh) {
      id++;
      counted = false;
      strong = false;
      accum = 0;
    }
    if (strong) return;
    accum += abs;
    const d = dir > 0 ? 1 : -1;
    if (!counted && accum >= GESTURE_MIN && abs >= GESTURE_PEAK) {
      counted = true;
      strong = n >= GESTURE_STRONG;
      onStep(d, { id, strong });
    } else if (counted && n >= GESTURE_STRONG) {
      strong = true;
      onStep(d, { id, strong });
    }
  };
}
