"use client";

import { useEffect, useRef, type SyntheticEvent } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "../animations/gsap";
import { closeSheet, openSheet, resetSheet } from "../animations/sheet";

/**
 * Panneau (services, explorations, mentions légales) : un <dialog> qui s'ouvre et se ferme avec une animation.
 * Il contient [data-sheet-overlay] (le voile), [data-sheet-panel], [data-sheet-scroll] et des
 * [data-sheet-item] (les blocs de contenu, qui entrent l'un après l'autre).
 */
export function useSheet() {
  const dialog = useRef<HTMLDialogElement>(null);
  const closing = useRef(false);
  const { contextSafe } = useGSAP({ scope: dialog });

  // On quitte la page avec le panneau ouvert : le scroll de la page ne doit pas rester bloqué.
  useEffect(() => {
    const d = dialog.current;
    return () => {
      if (d?.open) document.documentElement.style.overflow = "";
    };
  }, []);

  /**
   * À appeler après avoir changé le contenu : il est rendu au prochain rendu React.
   * `delay` (secondes) : pour laisser un autre panneau commencer à se fermer (voir SWAP_DELAY).
   */
  const open = (delay = 0) => {
    const show = () => {
      const d = dialog.current;
      if (!d || d.open) return; // double clic rapide : déjà ouvert
      d.showModal();
      d.querySelector("[data-sheet-scroll]")?.scrollTo(0, 0);
      document.documentElement.style.overflow = "hidden";
      if (!prefersReducedMotion()) contextSafe(() => openSheet(d))();
    };
    if (delay && !prefersReducedMotion()) contextSafe(() => gsap.delayedCall(delay, show))();
    else requestAnimationFrame(show);
  };

  const close = () => {
    const d = dialog.current;
    if (!d || !d.open || closing.current) return;
    if (prefersReducedMotion()) return d.close();
    closing.current = true;
    // La remise à zéro se fait dans onClose.
    contextSafe(() => closeSheet(d, () => d.close()))();
  };

  const dialogProps = {
    // Échap : on remplace la fermeture immédiate par la fermeture animée.
    onCancel: (e: SyntheticEvent) => {
      e.preventDefault();
      close();
    },
    // Toute fermeture (animée, ou immédiate quand le navigateur refuse d'attendre) :
    // on débloque le scroll et on remet le panneau à zéro pour la prochaine ouverture.
    onClose: (e: SyntheticEvent<HTMLDialogElement>) => {
      closing.current = false;
      // Un autre panneau a pu s'ouvrir entre-temps : la page reste alors bloquée derrière lui.
      if (!document.querySelector("dialog[open]")) document.documentElement.style.overflow = "";
      resetSheet(e.currentTarget);
    },
    className:
      "fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent",
  };

  return { dialog, closing, contextSafe, open, close, dialogProps };
}
