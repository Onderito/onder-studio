"use client";

import { useEffect, useEffectEvent, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { dragSheet, grabSheet, settleSheet, shouldClose, throwSheet } from "../animations/sheet";
import type { useSheet } from "./useSheet";

/** La vitesse du geste est mesurée sur ses derniers instants (ms), pas sur un seul mouvement. */
const SPEED_WINDOW = 100;

/**
 * Fermer le panneau en le tirant vers le bas : il suit le geste, puis part ou remonte au relâchement.
 * - Souris et doigt : sur les zones qui reçoivent `handleProps`.
 * - Doigt : aussi depuis le contenu, quand il est tout en haut (sinon, c'est le scroll natif).
 */
export function useSheetDrag({ dialog, closing, contextSafe }: ReturnType<typeof useSheet>) {
  // base : position du panneau au moment où on le saisit (il peut être encore en mouvement).
  const drag = useRef<{ startY: number; base: number; y: number; points: { y: number; t: number }[] } | null>(null);

  const start = (y: number) => {
    const d = dialog.current;
    if (!d || closing.current || drag.current) return false;
    const base = grabSheet(d);
    drag.current = { startY: y, base, y: base, points: [{ y, t: performance.now() }] };
    return true;
  };

  const move = (y: number) => {
    const g = drag.current;
    const d = dialog.current;
    if (!g || !d || closing.current) return;
    const now = performance.now();
    g.points = [...g.points.filter((p) => now - p.t < SPEED_WINDOW), { y, t: now }];
    // Vers le bas : suit le geste. Au-dessus de sa place : forte résistance (le panneau est déjà ouvert).
    const to = g.base + y - g.startY;
    g.y = to > 0 ? to : to * 0.15;
    dragSheet(d, g.y);
  };

  const end = () => {
    const g = drag.current;
    const d = dialog.current;
    drag.current = null;
    if (!g || !d || closing.current) return;
    // Doigt immobile avant de relâcher : plus de points récents, donc vitesse nulle.
    const now = performance.now();
    const recent = g.points.filter((p) => now - p.t < SPEED_WINDOW);
    const first = recent[0];
    const last = recent[recent.length - 1];
    const speed = recent.length > 1 ? (last.y - first.y) / Math.max(1, now - first.t) : 0; // px/ms, vers le bas > 0
    contextSafe(() => {
      if (shouldClose(g.y - g.base, speed)) {
        closing.current = true;
        throwSheet(d, () => d.close());
      } else {
        settleSheet(d);
      }
    })();
  };

  const onPull = useEffectEvent((step: "start" | "move" | "end", y: number) => {
    if (step === "start") return start(y);
    if (step === "move") move(y);
    else end();
    return true;
  });

  useEffect(() => {
    const scroll = dialog.current?.querySelector<HTMLElement>("[data-sheet-scroll]");
    if (!scroll) return;
    let from: { x: number; y: number } | null = null; // geste pas encore décidé : tirer, ou scroller ?
    let pulling = false;

    const onStart = (e: TouchEvent) => {
      const target = e.target as Element;
      const ok = e.touches.length === 1 && scroll.scrollTop <= 0 && !target.closest("[role=slider]");
      from = ok ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    };
    const onMove = (e: TouchEvent) => {
      const { clientX: x, clientY: y } = e.touches[0];
      if (from) {
        const dy = y - from.y;
        if (dy === 0 && x === from.x) return;
        // Vers le bas depuis le haut du contenu : on tire le panneau. Sinon, on laisse le scroll natif.
        pulling = dy > Math.abs(x - from.x) && onPull("start", from.y) === true;
        from = null;
      }
      if (!pulling) return;
      if (e.cancelable) e.preventDefault();
      onPull("move", y);
    };
    const onEnd = () => {
      from = null;
      if (pulling) onPull("end", 0);
      pulling = false;
    };

    scroll.addEventListener("touchstart", onStart, { passive: true });
    scroll.addEventListener("touchmove", onMove, { passive: false }); // non passif : on doit pouvoir retenir le scroll
    scroll.addEventListener("touchend", onEnd);
    scroll.addEventListener("touchcancel", onEnd);
    return () => {
      scroll.removeEventListener("touchstart", onStart);
      scroll.removeEventListener("touchmove", onMove);
      scroll.removeEventListener("touchend", onEnd);
      scroll.removeEventListener("touchcancel", onEnd);
    };
  }, [dialog]);

  /** À poser sur une zone à saisir (avec `touch-none`). */
  const handleProps = {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      if (e.button !== 0 || !e.isPrimary || (e.target as Element).closest("button")) return;
      if (start(e.clientY)) e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e.clientY);
    },
    // Fin du geste, quelle qu'en soit la raison (relâché, annulé par le navigateur…).
    onLostPointerCapture: end,
  };

  return handleProps;
}
