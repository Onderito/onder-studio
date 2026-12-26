import { COLS, PORTRAIT, ROWS } from "../content/portrait-ascii";
import type { EntryPhrase } from "../content/entry";

// ─── Réglages du dessin ─────────────────────────────────────────────
// Lettres utilisées pour le portrait, de la plus claire à la plus foncée : celles d'« Önder Studio ».
const RAMP = [" ", ".", ":", "i", "r", "t", "o", "d", "ö", "Ö"];
// Lettres qui défilent (mots en train de s'écrire, lettres bleues au repos).
const ALPHABET = "abcdefghijklmnopqrstuvwxyz";
const FONT = "ui-monospace, Menlo, Consolas, monospace";
// Taille du portrait : part de la hauteur de l'écran, plafonnée par sa largeur (déborde un peu sur mobile).
const SIZE_H = 0.74;
const SIZE_W = 1.2;
// Largeur d'une lettre une fois plongé dedans, en px : part de la largeur d'écran, bornée.
const ZOOM_CELL = 0.0125;
const ZOOM_CELL_MIN = 9.4;
const ZOOM_CELL_MAX = 18;
// Brouillage au départ : de combien de cases les lettres peuvent se tromper de place (largeur, hauteur).
const BLUR_X = 17;
const BLUR_Y = 11;
// Trou au centre pour les boutons : marge autour d'eux, en px.
const HOLE_MARGIN = 14;
// Pendant le zoom, les lettres viennent d'images préparées à l'avance, en plusieurs tailles : écart entre deux tailles.
const SPRITE_STEP = 1.2;
// ────────────────────────────────────────────────────────────────────

/** Tout ce que GSAP anime. */
export type AsciiState = {
  /** 0 = portrait entier, 1 = plongé dans les lettres. */
  zoom: number;
  /** 0 = brouillé, 1 = net. */
  sharp: number;
  /** 1 = le trou des boutons est ouvert. */
  hole: number;
  /** 1 = les lettres du fond s'effacent derrière la phrase. */
  dim: number;
  /** Rangement : 0 = au centre, 1 = à la place de la photo de profil. */
  land: number;
  /** 0 = lettres, 1 = vraie photo. */
  photo: number;
  /** Côté et centre du portrait au repos, en px. */
  size: number;
  cx: number;
  cy: number;
  /** Phrase : avancement de chaque morceau, de 0 à 1. */
  words: { p: number }[];
};

/** Hasard reproductible : le même nombre donne toujours la même valeur entre 0 et 1. */
export const hash = (i: number) => {
  const s = Math.sin(i * 127.1) * 43758.5453;
  return s - Math.floor(s);
};
const pick = (n: number) => ALPHABET[Math.floor(hash(n) * ALPHABET.length)];
const density = (c: number, r: number) =>
  c < 0 || r < 0 || c >= COLS || r >= ROWS ? 0 : Number(PORTRAIT[r * COLS + c]);

const newCanvas = (width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(width));
  canvas.height = Math.max(1, Math.ceil(height));
  return canvas;
};

/** Toutes les lettres, en noir puis en bleu, dessinées une fois pour toutes à une taille donnée (px réels). */
type Sprites = { ch: number; cell: number; image: HTMLCanvasElement };
const LETTERS = [...new Set([...RAMP, ...ALPHABET])];
const LETTER_INDEX = new Map(LETTERS.map((letter, i) => [letter, i]));
function makeSprites(ch: number, colors: string[]): Sprites {
  const cell = Math.ceil(ch * 1.3); // de la marge pour les trémas et les jambages
  const image = newCanvas(cell * LETTERS.length, cell * colors.length);
  const ctx = image.getContext("2d");
  if (ctx) {
    ctx.font = `500 ${ch * 0.98}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    colors.forEach((color, row) => {
      ctx.fillStyle = color;
      LETTERS.forEach((letter, i) => ctx.fillText(letter, (i + 0.5) * cell, (row + 0.5) * cell));
    });
  }
  return { ch, cell, image };
}

/**
 * Le portrait en lettres, dessiné dans un canvas. `draw` lit `state` : on anime state, puis on redessine.
 * `buttons` et `logo` : les éléments que les lettres contournent. `avatar` : la photo de profil qu'elles deviennent.
 */
export function createAsciiPortrait(
  canvas: HTMLCanvasElement,
  phrase: EntryPhrase,
  { buttons, logo, avatar }: { buttons: HTMLElement; logo: () => HTMLElement | null; avatar: () => HTMLElement | null },
) {
  const ctx = canvas.getContext("2d");
  const colors = getComputedStyle(document.documentElement);
  const ink = colors.getPropertyValue("--foreground").trim();
  const blue = colors.getPropertyValue("--accent").trim();
  let w = 0;
  let h = 0;
  let dpr = 1;
  let zoomMax = 1;
  let hole = { x: 0, y: 0 };
  let places: { col: number; row: number; letters: string[] }[] = [];
  // Case de la grille → morceau de phrase qui l'occupe.
  let owner = new Map<number, number>();
  // Lettres préparées, de la plus petite taille à la plus grande.
  let sprites: Sprites[] = [];
  let landing = false;
  // Le portrait net, en une image, pour le rangement.
  let still: HTMLCanvasElement[] = [];
  // Place de la photo de profil dans la page, une fois rangée.
  let place: DOMRect | null = null;

  const state: AsciiState = {
    zoom: 0,
    sharp: 0,
    hole: 1,
    dim: 0,
    land: 0,
    photo: 0,
    size: 0,
    cx: 0,
    cy: 0,
    words: phrase.map(() => ({ p: 0 })),
  };

  /** Mesure l'écran. `center` : recale aussi le portrait (avant le clic seulement). */
  function resize(center: boolean) {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    if (!center) return;
    // Taille entière : l'image du rangement tombe pile sur les mêmes pixels que les lettres.
    Object.assign(state, { size: Math.round(Math.min(h * SIZE_H, w * SIZE_W)), cx: w / 2, cy: h / 2 });
    hole = { x: buttons.offsetWidth / 2 + HOLE_MARGIN, y: buttons.offsetHeight / 2 + HOLE_MARGIN };
    const cell = Math.min(ZOOM_CELL_MAX, Math.max(ZOOM_CELL_MIN, w * ZOOM_CELL));
    zoomMax = Math.max(1.2, cell / (state.size / COLS));

    // Chaque morceau de phrase est rangé dans la grille de lettres du portrait, sans sortir de l'écran.
    const cw = (state.size * zoomMax) / COLS;
    const ch = (state.size * zoomMax) / ROWS;
    const left = COLS / 2 - w / 2 / cw;
    const top = ROWS / 2 - h / 2 / ch;
    owner = new Map();
    places = phrase.map(({ text, desktop, mobile }, n) => {
      const [u, v] = w < 700 ? mobile : desktop;
      const letters = Array.from(text);
      const min = Math.ceil(left) + 1;
      const max = Math.floor(left + w / cw) - letters.length - 1;
      const col = Math.max(min, Math.min(max, Math.round(left + (w * u) / cw - letters.length / 2)));
      const row = Math.round(top + (h * v) / ch);
      // Une case vide de chaque côté, pour que le mot se détache.
      for (let i = -1; i <= letters.length; i++) owner.set(row * 1000 + col + i, n);
      return { col, row, letters };
    });

    const rest = (state.size / ROWS) * dpr;
    const levels = Math.ceil(Math.log(zoomMax) / Math.log(SPRITE_STEP));
    sprites = Array.from({ length: levels + 1 }, (_, i) => makeSprites(rest * zoomMax ** (i / levels), [ink, blue]));
    still = drawStill();
  }

  /** Une image et ses réductions de moitié en moitié : elle reste nette et stable en rétrécissant. */
  function shrinkable(first: HTMLCanvasElement) {
    const sizes = [first];
    while (sizes[sizes.length - 1].width > 100) {
      const from = sizes[sizes.length - 1];
      const half = newCanvas(from.width / 2, from.height / 2);
      half.getContext("2d")?.drawImage(from, 0, 0, half.width, half.height);
      sizes.push(half);
    }
    return sizes;
  }

  /**
   * Le portrait net, entier, dessiné à part. Surtout pas copié depuis l'écran : sur mobile il en dépasse,
   * et Safari étire alors la partie visible, le visage grossit d'un coup.
   */
  function drawStill() {
    const image = newCanvas(state.size * dpr, state.size * dpr);
    const c = image.getContext("2d");
    if (!c) return [];
    // Avec les lettres préparées, comme à la fin du recul : redessinées autrement, elles changeraient de
    // place et de noirceur d'une image à l'autre, et on verrait un sursaut.
    const { cell, image: letters } = sprites[0];
    const cw = image.width / COLS;
    const ch = image.height / ROWS;
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const level = density(col, row);
        const sx = (LETTER_INDEX.get(RAMP[level]) ?? 0) * cell;
        if (level) c.drawImage(letters, sx, 0, cell, cell, (col + 0.5) * cw - cell / 2, (row + 0.5) * ch - cell / 2, cell, cell);
      }
    }
    return shrinkable(image);
  }

  /**
   * Le rangement : la vraie photo de la page, agrandie à la taille du portrait, revient à sa place. Les
   * lettres, posées exactement dessus, s'effacent en chemin. Une seule photo, donc aucun relais à l'arrivée.
   */
  function drawLanding(context: CanvasRenderingContext2D) {
    const t = place ? state.land : 0;
    const end = place ?? { left: 0, top: 0, width: state.size, height: state.size };
    // Taille divisée régulièrement (et non soustraite) : à l'œil, la vitesse du rétrécissement est constante.
    // Largeur et hauteur à part : la photo n'est pas tout à fait carrée, le portrait si. Avec une seule
    // échelle, le visage s'écraserait d'un coup au départ.
    const scaleX = (state.size / end.width) ** (1 - t);
    const scaleY = (state.size / end.height) ** (1 - t);
    const width = end.width * scaleX;
    const height = end.height * scaleY;
    // La position suit la taille : tout converge vers le même point, comme un seul zoom.
    const way = t === 0 ? 0 : (state.size - width) / (state.size - end.width);
    const x = state.cx - state.size / 2 + (end.left - state.cx + state.size / 2) * way;
    const y = state.cy - state.size / 2 + (end.top - state.cy + state.size / 2) * way;

    const photo = avatar();
    if (photo && place) {
      photo.style.transformOrigin = "0 0";
      // Contour invisible : sans cette marge, Safari n'efface pas le bord de la photo quand elle rétrécit et
      // laisse des traits derrière elle. (will-change les évite aussi, mais rend la photo floue en grand.)
      photo.style.outline = "2px solid rgba(255,255,255,0.01)";
      photo.style.transform = t === 1 ? "none" : `translate(${x - place.left}px, ${y - place.top}px) scale(${scaleX}, ${scaleY})`;
      photo.style.opacity = String(state.photo);
    }

    const letters = place ? 1 - state.photo : 1;
    if (letters > 0) {
      const image = still.findLast((s) => s.width >= width * dpr) ?? still[0];
      context.imageSmoothingQuality = "low"; // suffisant ici, « high » ferait saccader
      context.globalAlpha = letters;
      context.drawImage(image, x, y, width, height);
      context.globalAlpha = 1;
    }
    const box = logo()?.getBoundingClientRect();
    if (box) context.clearRect(box.left - 6, box.top - 6, box.width + 12, box.height + 12);
  }

  function draw() {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    // Portrait net et entier : dès qu'il part se ranger, il devient une seule image.
    if (!landing && state.land > 0) {
      landing = true;
      place = avatar()?.getBoundingClientRect() ?? null;
    }
    if (landing) {
      drawLanding(ctx);
      return;
    }
    const size = state.size * zoomMax ** state.zoom;
    const cw = size / COLS;
    const ch = size / ROWS;
    if (ch < 0.4) return;
    ctx.font = `500 ${ch * 0.98}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Taille fixe : vraies lettres, parfaitement nettes. Pendant le zoom : lettres préparées, car le
    // navigateur devrait sinon recalculer chaque lettre à chaque image, et l'animation saccaderait.
    // On les garde jusqu'au rangement (sharp > 0), sinon le portrait sursaute à la fin du recul.
    const zooming = state.zoom < 1 && (state.zoom > 0 || state.sharp > 0);
    const set = zooming ? (sprites.find((s) => s.ch >= ch * dpr * 0.999) ?? sprites[sprites.length - 1]) : null;
    const side = set ? (set.cell / set.ch) * ch : 0;
    const put = (letter: string, isBlue: boolean, x: number, y: number) => {
      if (set) {
        const sx = (LETTER_INDEX.get(letter) ?? -1) * set.cell;
        if (sx >= 0) {
          ctx.drawImage(set.image, sx, isBlue ? set.cell : 0, set.cell, set.cell, x - side / 2, y - side / 2, side, side);
          return;
        }
      }
      ctx.fillStyle = isBlue ? blue : ink;
      ctx.fillText(letter, x, y);
    };

    const now = performance.now() / 1000;
    const beat = Math.floor(now * 7); // lettres bleues au repos
    const spin = Math.floor(now * 22); // lettres qui défilent dans la phrase
    const holeX = hole.x / cw;
    const holeY = hole.y / ch;
    const alpha = 1 - 0.78 * state.dim;
    const box = logo()?.getBoundingClientRect();
    const gap = 6 + cw / 2;

    // Seulement les cases visibles à l'écran.
    const c0 = Math.floor((size / 2 - state.cx) / cw) - 1;
    const c1 = Math.ceil((size / 2 + w - state.cx) / cw) + 1;
    const r0 = Math.floor((size / 2 - state.cy) / ch) - 1;
    const r1 = Math.ceil((size / 2 + h - state.cy) / ch) + 1;

    for (let r = r0; r < r1; r++) {
      const y = state.cy + ((r + 0.5) / ROWS - 0.5) * size;
      for (let c = c0; c < c1; c++) {
        const i = r * COLS + c;
        const x = state.cx + ((c + 0.5) / COLS - 0.5) * size;
        const own = hash(r * 211 + c + 7); // chaque case a son propre tempo

        // La phrase : les lettres déjà trouvées, puis quelques-unes qui cherchent.
        const n = owner.get(r * 1000 + c);
        if (n !== undefined && state.words[n].p > 0 && own >= state.sharp) {
          const { col, letters } = places[n];
          const j = c - col;
          if (j < 0 || j >= letters.length) continue;
          const found = state.words[n].p * letters.length;
          if (j <= found + 4) {
            const ok = j < Math.floor(found + 1e-4);
            ctx.globalAlpha = ok ? 1 : 0.45;
            put(ok ? letters[j] : pick(j * 7 + spin), true, x, y);
            continue;
          }
        }

        // Le vide autour des boutons, puis autour du logo.
        if (state.hole > 0) {
          const q = (Math.abs(c + 0.5 - COLS / 2) / holeX) ** 4 + (Math.abs(r + 0.5 - ROWS / 2) / holeY) ** 4;
          if (q < state.hole * (1 + own * 0.7)) continue;
        }
        if (box && x > box.left - gap && x < box.right + gap && y > box.top - gap && y < box.bottom + gap) continue;

        // Le portrait : la bonne lettre, ou celle d'une case voisine tant qu'il est brouillé.
        let level: number;
        if (own < state.sharp) level = density(c, r);
        else {
          const g = Math.floor(now * 0.55 + own * 9);
          level = density(
            c + Math.round((hash(i + g * 13) - 0.5) * BLUR_X),
            r + Math.round((hash(i * 3 + g * 7) - 0.5) * BLUR_Y),
          );
          if (level) level = 1 + Math.floor(hash(i + g) * Math.min(9, level + 1));
        }
        if (!level) continue;
        ctx.globalAlpha = alpha;
        const isBlue = state.dim < 0.2 && own >= state.sharp && Math.floor(beat + own * 40) % 26 === 0;
        put(isBlue ? pick(i + beat) : RAMP[level], isBlue, x, y);
      }
    }
    ctx.globalAlpha = 1;
  }

  return { state, draw, resize };
}
