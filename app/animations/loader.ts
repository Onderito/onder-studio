import type { EntryPhrase } from "../content/entry";
import type { EntrySound } from "../components/entry-sound";
import { hash, type AsciiState } from "./ascii-portrait";
import { gsap } from "./gsap";

// ─── Réglages de l'entrée (secondes, à partir du clic) ──────────────
// Plongée dans le portrait.
const DIVE = 0.9;
// Temps pour écrire un morceau de la phrase (le moment où chacun commence est dans content/entry.ts).
const WORD = 0.45;
// Temps de lecture, une fois la phrase complète.
const READ = 0.7;
// On reste sur place : à chaque frappe, des lettres partent et le visage apparaît.
const FACE = 0.85;
// Puis l'image va se ranger à la place de la photo de profil. Elle accélère et s'arrête net :
// une fin en douceur se voit comme une photo qui corrige sa taille, surtout sur mobile.
const LAND = 0.55;
// Les lettres deviennent la vraie photo pendant cette première part du rangement, tant qu'elle est grande.
const PHOTO_FADE = 0.6;

// Sons : écart entre deux frappes, et volume. Les mêmes frappes accompagnent la phrase, puis son départ, à l'envers.
const TYPE_GAP = 0.055;
const TYPE_VOLUME = 0.3;
// Les dernières frappes accompagnent l'image, et s'arrêtent un peu avant le clic de la fin.
const TYPE_STOP = 0.12;
// ────────────────────────────────────────────────────────────────────

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Joue l'entrée, du clic jusqu'à la page. `avatar` : la photo de profil où le portrait se range. */
export function playEntry(
  state: AsciiState,
  phrase: EntryPhrase,
  {
    canvas,
    buttons,
    avatar,
    guides,
    sound,
    draw,
    onReveal,
    onComplete,
  }: {
    canvas: HTMLElement;
    buttons: HTMLElement;
    avatar: HTMLElement | null;
    guides: HTMLElement[];
    sound: EntrySound;
    draw: () => void;
    /** La page peut apparaître. */
    onReveal: () => void;
    onComplete: () => void;
  },
) {
  const start = phrase[0].at;
  const end = phrase[phrase.length - 1].at + WORD;
  const leave = end + READ;
  const land = leave + FACE;
  const placed = land + LAND;

  const tl = gsap.timeline({ onUpdate: draw, onComplete });
  sound.play("entree");

  /**
   * Des frappes régulières entre deux moments. `reverse` : dans l'autre sens, elles finissent en douceur.
   * `onStroke` : ce qui se passe à l'écran à chaque frappe.
   */
  const type = (from: number, to: number, reverse = false, onStroke?: (at: number) => void) => {
    const strokes = Math.round((to - from) / TYPE_GAP);
    for (let i = 0; i <= strokes; i++) {
      const n = reverse ? strokes - i : i;
      const u = n / strokes;
      const jitter = i && i < strokes ? (hash(n + 70) - 0.5) * 0.018 : 0;
      const volume = TYPE_VOLUME * Math.min(1, u * 5 + 0.4) * (1 - u * 0.35) * (0.8 + hash(n + 9) * 0.4);
      const options = { volume, rate: 0.95 + hash(n + 3) * 0.2 };
      const at = lerp(from, to, i / strokes) + jitter;
      tl.call(() => sound.play("frappe", options), undefined, at);
      onStroke?.(at);
    }
  };

  // 1. Les boutons s'effacent, on plonge dans les lettres.
  tl.to(buttons, { autoAlpha: 0, duration: 0.15 }, 0)
    .to(state, { hole: 0, duration: 0.35 }, 0)
    .to(state, { zoom: 1, duration: DIVE, ease: "power2.inOut" }, 0)
    .to(state, { dim: 1, duration: 0.5 }, 0.1);

  // 2. La phrase s'écrit, avec un bruit de frappe régulier du premier au dernier mot.
  phrase.forEach(({ at }, i) => tl.to(state.words[i], { p: 1, duration: WORD, ease: "none" }, at));
  type(start, end);

  // 3. On ne bouge pas : à chaque frappe, un paquet de lettres part et laisse le visage, de plus en plus vite.
  // Tout est en place juste avant que l'image parte : sinon les dernières lettres sauteraient d'un coup.
  const ready = land - 0.02;
  type(leave, placed - TYPE_STOP, true, (at) => {
    if (at < ready) tl.set(state, { sharp: (Math.max(0, at - leave) / FACE) ** 1.5 }, Math.max(leave, at));
  });
  tl.to(state, { dim: 0, duration: FACE }, leave)
    .set(state, { sharp: 1 }, ready);

  // 4. Il se range à la place de la photo de profil, et la page apparaît autour.
  tl.call(() => window.scrollTo(0, 0), undefined, land)
    .to(state, { land: 1, duration: LAND, ease: "power1.in" }, land)
    .to(state, { photo: 1, duration: LAND * PHOTO_FADE, ease: "sine.inOut" }, land)
    // Posée : le clic, puis la page apparaît autour. La photo ne bouge plus.
    .call(() => sound.play("range", { volume: 0.7 }), undefined, placed)
    .call(onReveal, undefined, placed);
  // Sans photo dans la page, le portrait s'efface simplement au centre.
  if (!avatar) tl.to(canvas, { opacity: 0, duration: 0.3 }, placed);
  if (guides.length) tl.to(guides, { opacity: 1, duration: 0.6 }, placed);
  return tl;
}

/** Un clic pendant l'animation : on passe directement à la page. */
export function skipEntry(
  { canvas, avatar, guides }: { canvas: HTMLElement; avatar: HTMLElement | null; guides: HTMLElement[] },
  onComplete: () => void,
) {
  // La photo était peut-être en route : elle revient directement à sa place.
  if (avatar) avatar.style.transform = "none";
  return gsap
    .timeline({ onComplete })
    .to(canvas, { opacity: 0, duration: 0.3 }, 0)
    .to([avatar, ...guides].filter(Boolean), { opacity: 1, duration: 0.4 }, 0.1);
}
