"use client";

import { useRef } from "react";
import { useGSAP } from "../animations/gsap";
import { playPixels } from "../animations/pixels";
import { playPaper } from "./sound";

/**
 * Survol d'une image (la photo de profil) : elle se remplit de petits carrés bleus posés au hasard,
 * jusqu'à être entièrement couverte, puis les carrés disparaissent dans un autre ordre
 * et l'image revient. Un froissement de papier les accompagne, puis le même à l'envers.
 *
 * Se place dans le conteneur (position: relative) de l'image, et écoute son survol.
 * Dessiné sur un <canvas> : quelques centaines de carrés sans créer d'éléments DOM.
 */
export default function PixelHover({ cell = 16 }: { /** Côté d'un carré, en px CSS. */ cell?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const cv = canvas.current;
      const host = cv?.parentElement;
      if (!cv || !host || !contextSafe) return;

      let tl: gsap.core.Timeline | null = null;
      const play = contextSafe(() => {
        if (tl?.isActive()) return;
        // Uniquement avec une vraie souris, et pas si l'utilisateur limite les animations.
        if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
        tl = playPixels(cv, host, cell, playPaper);
      });
      host.addEventListener("pointerenter", play);
      return () => host.removeEventListener("pointerenter", play);
    },
    { scope: canvas, dependencies: [cell], revertOnUpdate: true },
  );

  return <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 size-full" />;
}
