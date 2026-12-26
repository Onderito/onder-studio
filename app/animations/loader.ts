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
// Recul : le portrait se referme et devient net.
const BACK = 1.05;
// Puis il va se ranger à la place de la photo de profil, dans le même élan. Il accélère et s'arrête net :
// une fin en douceur se voit comme une photo qui corrige sa taille, surtout sur mobile.
const LAND = 0.95;
// Vitesse gardée au passage sur le portrait net : 0 = il s'arrête, plus haut = il file.
const THROUGH = 1.7;
// Les lettres deviennent la vraie photo pendant cette première part du rangement, tant qu'elle est grande.
const PHOTO_FADE = 0.5;

// Sons : écart entre deux frappes pendant la phrase, et volume.
const TYPE_GAP = 0.055;
const TYPE_VOLUME = 0.3;
// Sons du recul : le même bruit, quelques fois, qui s'espace. Pour chaque fois, son moment (secondes) et son volume.
const BACK_TOUCHES = [
  [0.21, 0.5],
  [0.39, 0.42],
  [0.53, 0.34],
  [0.68, 0.26],
  [0.89, 0.18],
];
// Hauteur de la première (1 = d'origine, plus bas = plus grave), et ce que chaque suivante perd.
const BACK_RATE = 0.95;
const BACK_RATE_STEP = 0.04;
// ────────────────────────────────────────────────────────────────────

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/*
 * Les deux courbes du recul, faites pour s'enchaîner sans à-coup. À l'œil, la vitesse d'un zoom se compte
 * en rapport de taille : `path` est ce chemin (logarithme), `time` sa durée, `speed` la vitesse au relais.
 */
/** Part à l'arrêt, arrive au relais à la vitesse `speed`. */
const arriveAt = (speed: number, path: number, time: number) => (u: number) =>
  3 * u ** 2 - 2 * u ** 3 + ((time * speed) / path) * (u ** 3 - u ** 2);
/** Repart du relais à la vitesse `speed`, puis accélère jusqu'au bout. */
const leaveAt = (speed: number, path: number, time: number) => (u: number) => {
  const k = (speed * time) / path;
  return k * u + (1 - k) * u ** 2;
};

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
  const land = back + BACK;
  const placed = land + LAND;

  const tl = gsap.timeline({ onUpdate: draw, onComplete });
  sound.play("entree");

  // 1. Les boutons s'effacent, on plonge dans les lettres.
  tl.to(buttons, { autoAlpha: 0, duration: 0.15 }, 0)
    .to(state, { hole: 0, duration: 0.35 }, 0)
    .to(state, { zoom: 1, duration: DIVE, ease: "power2.inOut" }, 0)
    .to(state, { dim: 1, duration: 0.5 }, 0.1);

  // 2. La phrase s'écrit, avec un seul bruit de frappe du premier au dernier mot.
  phrase.forEach(({ at }, i) => tl.to(state.words[i], { p: 1, duration: WORD, ease: "none" }, at));
  const strokes = Math.round((end - start) / TYPE_GAP);
  for (let i = 0; i <= strokes; i++) {
    const u = i / strokes;
    const jitter = i && i < strokes ? (hash(i + 70) - 0.5) * 0.018 : 0;
    const volume = TYPE_VOLUME * Math.min(1, u * 5 + 0.4) * (1 - u * 0.35) * (0.8 + hash(i + 9) * 0.4);
    tl.call(() => sound.play("frappe", { volume, rate: 0.95 + hash(i + 3) * 0.2 }), undefined, lerp(start, end, u) + jitter);
  }

  // 3. On recule, le portrait devient net, avec quelques frappes qui s'espacent.
  const zoomPath = Math.log(state.zoomMax);
  const landPath = Math.log(state.size / (avatar?.offsetWidth || 50));
  // Bornée : au-delà, le zoom repartirait en arrière avant de reculer.
  const speed = Math.min(THROUGH, (2.2 * zoomPath) / BACK, (0.95 * landPath) / LAND);
  tl.to(state, { zoom: 0, duration: BACK, ease: arriveAt(speed, zoomPath, BACK) }, back)
    .to(state, { dim: 0, duration: BACK * 0.7 }, back + 0.1)
    .to(state, { sharp: 1, duration: BACK * 0.6, ease: "power1.in" }, back + BACK * 0.38);
  BACK_TOUCHES.forEach(([at, volume], i) => {
    const options = { volume, rate: BACK_RATE - i * BACK_RATE_STEP, pan: i % 2 ? 0.25 : -0.25 };
    tl.call(() => sound.play("frappe", options), undefined, back + at);
  });

  // 4. Il se range à la place de la photo de profil, et la page apparaît autour.
  tl.call(() => window.scrollTo(0, 0), undefined, land)
    .to(state, { land: 1, duration: LAND, ease: leaveAt(speed, landPath, LAND) }, land)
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
