"use client";

import { useRef } from "react";
import { createGrain } from "../animations/grain";
import { prefersReducedMotion, useGSAP } from "../animations/gsap";

/**
 * Vignette de projet ou de service : au survol de la ligne (le lien ou le bouton parent), l'image se décompose en points,
 * puis se recompose quand la souris repart (réglages dans animations/grain.ts).
 *
 * Au repos, c'est l'image normale ; le canvas ne sert que pendant le survol.
 */
export default function GrainImage({ src, size }: { src: string; size: number }) {
  const root = useRef<HTMLSpanElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP(
    () => {
      const row = img.current?.closest<HTMLElement>("a, button");
      const grain = img.current && canvas.current && createGrain(img.current, canvas.current, size);
      if (!row || !grain) return;

      const enter = () => {
        if (!prefersReducedMotion()) grain.enter();
      };
      // Au doigt, pas de survol : l'image reste telle quelle.
      const onEnter = (e: PointerEvent) => {
        if (e.pointerType !== "touch") enter();
      };
      const onFocus = () => {
        if (row.matches(":focus-visible")) enter();
      };
      row.addEventListener("pointerenter", onEnter);
      row.addEventListener("pointerleave", grain.leave);
      row.addEventListener("focus", onFocus);
      row.addEventListener("blur", grain.leave);
      return () => {
        row.removeEventListener("pointerenter", onEnter);
        row.removeEventListener("pointerleave", grain.leave);
        row.removeEventListener("focus", onFocus);
        row.removeEventListener("blur", grain.leave);
        grain.destroy();
      };
    },
    { scope: root, dependencies: [src, size], revertOnUpdate: true },
  );

  return (
    <span ref={root} className="relative block" style={{ width: size, height: size }}>
      {/* Déjà à la bonne taille (×4 pour les écrans denses) : pas d'optimiseur. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={img} src={src} alt="" width={size} height={size} />
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
    </span>
  );
}
