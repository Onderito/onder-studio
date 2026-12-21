"use client";

import { useRef, type FocusEvent } from "react";
import { prefersReducedMotion, useGSAP } from "../animations/gsap";
import { hideBar, showBar, slideBar } from "../animations/hover-bar";

/**
 * Barre de survol partagée par les listes (projets, services) : un seul fond gris par liste
 * qui glisse d'une ligne à l'autre. En descendant la liste, on la voit descendre progressivement.
 *
 * Usage : la barre est un élément absolu (top: 0) dans la liste en position relative ;
 * `moveTo` reçoit la ligne survolée (son offsetParent doit être la liste).
 */
export function useHoverBar<T extends HTMLElement>() {
  const bar = useRef<T>(null);
  const visible = useRef(false);
  const { contextSafe } = useGSAP();

  const moveTo = (row: HTMLElement) => {
    const el = bar.current;
    if (!el) return;
    const place = { y: row.offsetTop, height: row.offsetHeight };
    // Première ligne survolée : elle apparaît sur place ; ensuite, elle glisse.
    const move = visible.current && !prefersReducedMotion() ? slideBar : showBar;
    contextSafe(() => move(el, place))();
    visible.current = true;
  };

  const hide = () => {
    visible.current = false;
    const el = bar.current;
    if (el) contextSafe(() => hideBar(el))();
  };

  /** À poser sur la liste : la barre disparaît quand la souris ou le focus clavier la quitte. */
  const listProps = {
    onPointerLeave: hide,
    onBlur: (e: FocusEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget)) hide();
    },
  };

  return { bar, moveTo, hide, listProps };
}
