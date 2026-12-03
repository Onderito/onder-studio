"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import ExplorationContent from "./ExplorationContent";
import ProjectList from "./ProjectList";
import {
  explorationHref,
  explorationLinksIn,
  explorationsIn,
  type Exploration,
} from "../content/explorations";
import { useLang, useT } from "./LangProvider";

/**
 * Explorations de l'accueil : même liste que les projets ; au clic, l'exploration s'ouvre
 * dans un grand panneau qui monte du bas (même mécanique que le panneau des services, qui
 * arrive de la droite). La page /explorations/… reste accessible (⌘-clic, lien partagé).
 */
export default function ExplorationList() {
  const dialog = useRef<HTMLDialogElement>(null);
  const lang = useLang();
  const t = useT();
  // La dernière exploration ouverte reste affichée pendant l'animation de fermeture.
  const [active, setActive] = useState<Exploration | null>(null);
  const closing = useRef(false);
  // On quitte la page avec le panneau ouvert : le scroll de la page ne doit pas rester bloqué.
  useEffect(
    () => () => {
      document.documentElement.style.overflow = "";
    },
    [],
  );

  const reduce = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const open = (href: string) => {
    const d = dialog.current;
    const e = explorationsIn(lang).find((x) => explorationHref(x.slug, lang) === href);
    if (!d || !e) return;
    setActive(e);
    // Le contenu est rendu au prochain rendu React : on anime juste après.
    requestAnimationFrame(() => {
      if (d.open) return; // double clic rapide : déjà ouvert
      d.showModal();
      d.querySelector<HTMLElement>("[data-sheet-scroll]")?.scrollTo(0, 0);
      document.documentElement.style.overflow = "hidden";
      if (reduce()) return;

      const items = d.querySelectorAll("[data-sheet-item]");
      gsap.set(items, { transition: "none" });
      gsap
        .timeline({
          onComplete: () => gsap.set(items, { clearProps: "transition" }),
        })
        .fromTo(
          d.querySelector("[data-sheet-overlay]"),
          { opacity: 0 },
          { opacity: 1, duration: 0.4, ease: "power1.out" },
          0,
        )
        .fromTo(
          d.querySelector("[data-sheet-panel]"),
          { yPercent: 100 },
          { yPercent: 0, duration: 0.9, ease: "expo.out" },
          0,
        )
        // Contenu : même entrée que la page (légère montée), dans l'ordre de lecture.
        .fromTo(
          items,
          { opacity: 0 },
          { opacity: 1, duration: 0.6, ease: "power1.out", stagger: 0.06 },
          0.2,
        )
        .fromTo(
          items,
          { y: 16 },
          { y: 0, duration: 1.2, ease: "expo.out", stagger: 0.06 },
          0.2,
        );
    });
  };

  const close = () => {
    const d = dialog.current;
    if (!d || !d.open || closing.current) return;
    const done = () => d.close(); // la remise à zéro se fait dans onClose
    if (reduce()) return done();

    closing.current = true;
    gsap
      .timeline({ onComplete: done })
      .to(
        d.querySelector("[data-sheet-panel]"),
        { yPercent: 100, duration: 0.5, ease: "power3.in" },
        0,
      )
      .to(
        d.querySelector("[data-sheet-overlay]"),
        { opacity: 0, duration: 0.3, ease: "power1.out" },
        0.2,
      );
  };

  // --- Glisser le haut du panneau vers le bas : il suit le doigt / la souris ; relâché assez
  //     bas (ou lancé assez vite), il se ferme dans la continuité du geste, sinon il remonte.
  const drag = useRef<{
    startY: number;
    lastY: number;
    lastT: number;
    v: number;
  } | null>(null);
  const parts = () => {
    const d = dialog.current;
    return {
      panel: d?.querySelector<HTMLElement>("[data-sheet-panel]") ?? null,
      overlay: d?.querySelector<HTMLElement>("[data-sheet-overlay]") ?? null,
    };
  };
  const onDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      e.button !== 0 ||
      closing.current ||
      (e.target as Element).closest("button")
    )
      return;
    const { panel, overlay } = parts();
    gsap.killTweensOf([panel, overlay]);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      startY: e.clientY,
      lastY: e.clientY,
      lastT: performance.now(),
      v: 0,
    };
  };
  const onDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = drag.current;
    if (!g) return;
    const { panel, overlay } = parts();
    if (!panel) return;
    const now = performance.now();
    g.v = (e.clientY - g.lastY) / Math.max(1, now - g.lastT); // px/ms, vers le bas > 0
    g.lastY = e.clientY;
    g.lastT = now;
    // Vers le bas : suit le geste. Vers le haut : forte résistance (le panneau est déjà ouvert).
    const dy = e.clientY - g.startY;
    const y = dy > 0 ? dy : dy * 0.15;
    gsap.set(panel, { y });
    gsap.set(overlay, { opacity: 1 - Math.max(0, y) / panel.offsetHeight });
  };
  const onDragEnd = () => {
    const g = drag.current;
    drag.current = null;
    const d = dialog.current;
    const { panel, overlay } = parts();
    if (!g || !d || !panel) return;
    const y = Number(gsap.getProperty(panel, "y"));
    if (y > 140 || g.v > 0.6) {
      // Fermeture dans l'élan du geste.
      closing.current = true;
      gsap
        .timeline({ onComplete: () => d.close() })
        .to(
          panel,
          { y: panel.offsetHeight, duration: 0.35, ease: "power2.out" },
          0,
        )
        .to(overlay, { opacity: 0, duration: 0.3, ease: "power1.out" }, 0);
    } else {
      gsap.to(panel, { y: 0, duration: 0.6, ease: "expo.out" });
      gsap.to(overlay, { opacity: 1, duration: 0.4, ease: "power1.out" });
    }
  };

  return (
    <>
      <ProjectList
        items={explorationLinksIn(lang)}
        variant="exploration"
        onOpen={(item) => item.href && open(item.href)}
      />

      <dialog
        ref={dialog}
        aria-label={active?.title}
        // Échap : on remplace la fermeture immédiate par la fermeture animée.
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        // Toute fermeture (animée, ou immédiate quand le navigateur refuse d'attendre) :
        // on débloque le scroll et on remet le panneau à zéro pour la prochaine ouverture.
        onClose={(e) => {
          const d = e.currentTarget;
          closing.current = false;
          document.documentElement.style.overflow = "";
          const parts = d.querySelectorAll(
            "[data-sheet-panel], [data-sheet-overlay], [data-sheet-item]",
          );
          gsap.killTweensOf(parts);
          gsap.set(parts, { clearProps: "all" });
        }}
        className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent"
      >
        {/* Voile clair (couleur du fond à 85 %), comme pour les services. */}
        <div
          data-sheet-overlay
          className="absolute inset-0 bg-background/85"
          onClick={close}
        />

        {/* Panneau : monte du bas et prend presque tout l'écran, une bande de page reste visible en haut. */}
        <div
          data-sheet-panel
          className="absolute inset-x-0 bottom-0 top-[max(4dvh,24px)] flex flex-col rounded-t-[16px] border-t-[0.5px] border-muted/15 bg-background shadow-[0_-8px_32px_rgba(41,41,41,0.08)]"
        >
          {/* Barre du haut : poignée et « Fermer ». On peut la saisir et la tirer vers le bas. */}
          <div
            onPointerDown={onDragStart}
            onPointerMove={onDragMove}
            onPointerUp={onDragEnd}
            onPointerCancel={onDragEnd}
            className="relative flex shrink-0 cursor-grab touch-none select-none justify-end px-6 pb-3 pt-5 active:cursor-grabbing md:px-10"
          >
            <span
              aria-hidden
              className="absolute left-1/2 top-2 h-1 w-9 -translate-x-1/2 rounded-full bg-muted/20"
            />
            <button
              type="button"
              onClick={close}
              data-click-sound
              className="cursor-pointer text-muted transition-colors duration-300 ease-[var(--ease-power2-out)] hover:text-foreground"
            >
              {t.close}
            </button>
          </div>

          {active && (
            <div
              data-sheet-scroll
              className="flex-1 overflow-y-auto overscroll-contain"
            >
              {/* Même colonne que la page (sans les lignes guides). */}
              <div className="relative mx-auto w-full max-w-[808px] px-4 pb-16 md:pl-[18px] md:pr-3">
                <div className="flex w-full max-w-[778px] flex-col [&>section:first-child]:mt-10">
                  <ExplorationContent e={active} revealAttr="data-sheet-item" lang={lang} />
                </div>
              </div>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
