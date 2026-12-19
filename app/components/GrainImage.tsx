"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

// ─── Réglages du grain ──────────────────────────────────────────────
// Points par côté. Moins = gros grain très graphique, plus = fin et fidèle à l'image.
const GRID = 28;

// Taille des points. Plus grand = image plus dense et plus foncée, plus petit = plus aérée.
const DOT = 1.15;

// Contraste entre zones claires et foncées. 0.5 = doux et dense, 1 = clairs très fins.
const CONTRAST = 0.8;

// Entrée de la souris : l'image se décompose. Plus court = plus nerveux.
const IN = { duration: 0.6, ease: "power2.out" };

// Sortie : l'image se recompose.
const OUT = { duration: 0.45, ease: "power2.out" };

// Balayage en diagonale. 0 = tous les points en même temps, 2 = vague très étirée.
const SWEEP = 1;
// ────────────────────────────────────────────────────────────────────

const INK = "#292929";

/**
 * Vignette de projet : au survol de la ligne (le lien parent), l'image se décompose en points,
 * plus ou moins gros selon sa densité, puis se recompose quand la souris repart.
 *
 * Au repos, c'est l'image normale ; le canvas ne sert que pendant le survol.
 */
export default function GrainImage({ src, size }: { src: string; size: number }) {
  const img = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const im = img.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    const row = im?.closest("a");
    if (!im || !cv || !ctx || !row) return;

    /** Densité de chaque case (0 = vide, 1 = plein), lue une seule fois. */
    let density: number[] | null = null;
    const read = () => {
      const c = document.createElement("canvas");
      c.width = c.height = im.naturalWidth;
      const x = c.getContext("2d", { willReadFrequently: true });
      if (!x) return null;
      x.drawImage(im, 0, 0);
      const { data } = x.getImageData(0, 0, c.width, c.width);
      const sum = new Array<number>(GRID * GRID).fill(0);
      const count = new Array<number>(GRID * GRID).fill(0);
      for (let py = 0; py < c.width; py++)
        for (let px = 0; px < c.width; px++) {
          const i = Math.floor((py * GRID) / c.width) * GRID + Math.floor((px * GRID) / c.width);
          sum[i] += data[(py * c.width + px) * 4 + 3] / 255;
          count[i]++;
        }
      return sum.map((s, i) => s / count[i]);
    };

    const p = { v: 0 };
    const rest = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      im.style.opacity = "";
    };
    const draw = () => {
      if (!density) return;
      const cell = cv.width / GRID;
      const from = im.naturalWidth / GRID;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = INK;
      for (let i = 0; i < density.length; i++) {
        if (!density[i]) continue;
        const cx = i % GRID;
        const cy = Math.floor(i / GRID);
        const delay = (cx + cy) / (2 * (GRID - 1));
        // 0 = morceau d'image, 1 = point.
        const q = gsap.utils.clamp(0, 1, p.v * (1 + SWEEP) - delay * SWEEP);
        if (q < 1) {
          ctx.globalAlpha = 1 - q;
          ctx.drawImage(im, cx * from, cy * from, from, from, cx * cell, cy * cell, cell, cell);
        }
        if (q > 0) {
          const side = Math.min(0.9, Math.pow(density[i], CONTRAST) * DOT) * cell * q;
          ctx.globalAlpha = q;
          ctx.fillRect((cx + 0.5) * cell - side / 2, (cy + 0.5) * cell - side / 2, side, side);
        }
      }
      ctx.globalAlpha = 1;
    };

    const enter = () => {
      if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
      if (!im.complete || !im.naturalWidth) return;
      density ??= read();
      if (!density) return;
      const px = Math.round(size * (window.devicePixelRatio || 1));
      if (cv.width !== px) cv.width = cv.height = px;
      im.style.opacity = "0";
      draw();
      gsap.to(p, { v: 1, ...IN, onUpdate: draw, onComplete: draw, overwrite: true });
    };
    const leave = () => {
      if (!p.v) return rest();
      gsap.to(p, { v: 0, ...OUT, onUpdate: draw, onComplete: rest, overwrite: true });
    };

    // Au doigt, pas de survol : l'image reste telle quelle.
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "touch") enter();
    };
    const onFocus = () => {
      if (row.matches(":focus-visible")) enter();
    };
    row.addEventListener("pointerenter", onEnter);
    row.addEventListener("pointerleave", leave);
    row.addEventListener("focus", onFocus);
    row.addEventListener("blur", leave);
    return () => {
      row.removeEventListener("pointerenter", onEnter);
      row.removeEventListener("pointerleave", leave);
      row.removeEventListener("focus", onFocus);
      row.removeEventListener("blur", leave);
      gsap.killTweensOf(p);
      rest();
    };
  }, [src, size]);

  return (
    <span className="relative block" style={{ width: size, height: size }}>
      {/* Déjà à la bonne taille (×4 pour les écrans denses) : pas d'optimiseur. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={img} src={src} alt="" width={size} height={size} />
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
    </span>
  );
}
