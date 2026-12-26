import { gsap } from "./gsap";

const COLOR = "#3155e7"; // accent
// Les carrés couvrent l'image, puis disparaissent. En inOut : pas d'à-coup au milieu.
const FILL = { duration: 0.9, ease: "power2.inOut" };
const CLEAR = { duration: 1.1, ease: "power2.inOut" };
// Temps où l'image est entièrement couverte, en secondes.
const HOLD = 0.1;
// Départ des sons, en secondes : chacun est le plus fort quand les carrés vont le plus vite.
const SOUND_IN = 0; // à l'endroit, quand ils arrivent
const SOUND_OUT = 1.2; // à l'envers, quand ils repartent

/** Ordre aléatoire : rang[i] = position de la case i dans le tirage. */
function randomRanks(n: number) {
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const ranks = new Array<number>(n);
  order.forEach((cell, rank) => (ranks[cell] = rank));
  return ranks;
}

/** Remplit `host` de petits carrés posés au hasard, puis les retire dans un autre ordre. `sound` : le bruit des carrés. */
export function playPixels(cv: HTMLCanvasElement, host: HTMLElement, cell: number, sound: (reverse: boolean) => void) {
  const ctx = cv.getContext("2d");
  if (!ctx) return null;

  // clientWidth/Height : taille réelle, sans les transforms de l'entrée.
  const w = host.clientWidth;
  const h = host.clientHeight;
  const dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const n = cols * rows;
  const fillRank = randomRanks(n);
  const clearRank = randomRanks(n);
  const p = { fill: 0, clear: 0 };

  const draw = () => {
    const filled = p.fill * n;
    const cleared = p.clear * n;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = COLOR;
    for (let i = 0; i < n; i++) {
      if (fillRank[i] < filled && clearRank[i] >= cleared) {
        // Légèrement plus grand (+0.5px) pour éviter les liserés entre deux carrés.
        ctx.fillRect((i % cols) * cell, Math.floor(i / cols) * cell, cell + 0.5, cell + 0.5);
      }
    }
  };

  return gsap
    .timeline({ onUpdate: draw, onComplete: () => ctx.clearRect(0, 0, w, h) })
    // Plus lent et en inOut : les carrés arrivent et repartent en douceur, sans à-coup au milieu.
    .to(p, { fill: 1, ...FILL })
    .to(p, { clear: 1, ...CLEAR }, `+=${HOLD}`)
    .call(sound, [false], SOUND_IN)
    .call(sound, [true], SOUND_OUT);
}
