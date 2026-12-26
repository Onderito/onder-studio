import type { EntryPhrase } from "../content/entry";
import type { EntrySound } from "../components/entry-sound";
import { hash, type AsciiState } from "./ascii-portrait";
import { gsap } from "./gsap";

// ─── Réglages de l'entrée (secondes, à partir du clic) ──────────────
// Plongée dans le portrait.
const DIVE = 0.7;
// Temps pour écrire un morceau de la phrase (le moment où chacun commence est dans content/entry.ts).
const WORD = 0.45;
// Temps de lecture, une fois la phrase complète.
const READ = 0.75;
// Recul : le portrait se referme et devient net.
const BACK = 1.2;
// Petite pause sur le portrait net.
const HOLD = 0.15;
// Le portrait va se ranger à la place de la photo de profil.
const LAND = 0.95;
// La page commence à apparaître à cette part du rangement (0 à 1).
const REVEAL_AT = 0.74;
// La vraie photo prend le relais à cette part : le portrait doit déjà être à sa place, sinon on voit double.
const PHOTO_AT = 0.86;

// Sons : écart entre deux frappes pendant la phrase, volume, puis nombre de frappes pendant le recul.
const TYPE_GAP = 0.055;
const TYPE_VOLUME = 0.3;
const GRAIN = 64;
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
  const back = end + READ;
  const land = back + BACK + HOLD;
  const reveal = land + LAND * REVEAL_AT;
  const box = () => avatar?.getBoundingClientRect() ?? { left: state.cx, top: state.cy, width: 0, height: 0 };

  const tl = gsap.timeline({ onUpdate: draw, onComplete });
  sound.play("entree");

  // 1. Les boutons s'effacent, on plonge dans les lettres.
  tl.to(buttons, { autoAlpha: 0, duration: 0.15 }, 0)
    .to(state, { hole: 0, duration: 0.35 }, 0)
    .to(state, { zoom: 1, duration: DIVE, ease: "power3.inOut" }, 0)
    .to(state, { dim: 1, duration: 0.5 }, 0.1);

  // 2. La phrase s'écrit, avec un seul bruit de frappe du premier au dernier mot.
  phrase.forEach(({ at }, i) => tl.to(state.words[i], { p: 1, duration: WORD, ease: "none" }, at));
  const strokes = Math.round((end - start) / TYPE_GAP);
  for (let i = 0; i <= strokes; i++) {
    const u = i / strokes;
    const jitter = i && i < strokes ? (hash(i + 70) - 0.5) * 0.018 : 0;
    const volume = TYPE_VOLUME * Math.min(1, u * 5 + 0.4) * (1 - u * 0.35) * (0.8 + hash(i + 9) * 0.4);
    tl.call(() => sound.play("tic", { volume, rate: 0.95 + hash(i + 3) * 0.2 }), undefined, lerp(start, end, u) + jitter);
  }

  // 3. On recule, le portrait devient net. Les frappes se resserrent et s'adoucissent.
  tl.to(state, { zoom: 0, duration: BACK, ease: "power3.inOut" }, back)
    .to(state, { dim: 0, duration: BACK * 0.7 }, back + 0.1)
    .to(state, { sharp: 1, duration: BACK * 0.6, ease: "power1.in" }, back + BACK * 0.38)
    .call(() => sound.play("apparait", { volume: 0.8 }), undefined, back + BACK * 0.93);
  for (let i = 0; i < GRAIN; i++) {
    const u = i / (GRAIN - 1);
    const options = { volume: lerp(0.5, 0.1, u), rate: 0.85 + hash(i) * 0.5, pan: (hash(i + 50) - 0.5) * 1.4 * u };
    tl.call(() => sound.play("tic", options), undefined, back + 0.1 + BACK * 0.9 * u ** 0.55);
  }

  // 4. Il se range à la place de la photo de profil, et la page apparaît autour.
  tl.call(() => window.scrollTo(0, 0), undefined, land)
    .to(
      state,
      {
        size: () => box().width,
        cx: () => box().left + box().width / 2,
        cy: () => box().top + box().height / 2,
        duration: LAND,
        ease: "power3.inOut",
      },
      land,
    )
    .call(onReveal, undefined, reveal)
    .call(() => sound.play("range", { volume: 0.7 }), undefined, land + LAND * PHOTO_AT)
    .to(canvas, { opacity: 0, duration: 0.3 }, land + LAND);
  if (avatar) tl.to(avatar, { opacity: 1, duration: 0.2 }, land + LAND * PHOTO_AT);
  if (guides.length) tl.to(guides, { opacity: 1, duration: 0.6 }, reveal);
  return tl;
}

/** Un clic pendant l'animation : on passe directement à la page. */
export function skipEntry(
  { canvas, avatar, guides }: { canvas: HTMLElement; avatar: HTMLElement | null; guides: HTMLElement[] },
  onComplete: () => void,
) {
  return gsap
    .timeline({ onComplete })
    .to(canvas, { opacity: 0, duration: 0.3 }, 0)
    .to([avatar, ...guides].filter(Boolean), { opacity: 1, duration: 0.4 }, 0.1);
}
