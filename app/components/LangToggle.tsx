"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { localePath, locales, stripLocale, type Locale } from "../i18n";
import { useLang, useT } from "./LangProvider";

/** Durée du glissement de la pastille avant de changer de page (ms). */
const SLIDE = 260;

/**
 * Toggle de langue « FR | EN » : même principe que le sélecteur Défilement / Galerie, en
 * miniature (12px, exception voulue à la règle des 16px). Une pastille blanche glisse sous
 * la langue active. Changer de langue recharge la page (chaque langue a son propre layout) :
 * on laisse d'abord la pastille glisser, puis on navigue.
 */
export default function LangToggle({ className = "" }: { className?: string }) {
  const lang = useLang();
  const t = useT();
  const path = stripLocale(usePathname());
  // Langue affichée par la pastille : passe à la nouvelle dès le clic, avant la navigation.
  const [shown, setShown] = useState<Locale>(lang);
  // Retour arrière : la page restaurée depuis le cache garde sa pastille déplacée, on la remet.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => e.persisted && setShown(lang);
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, [lang]);

  const go = (e: MouseEvent<HTMLAnchorElement>, l: Locale) => {
    if (l === lang || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) {
      if (l === lang) e.preventDefault();
      return;
    }
    e.preventDefault();
    setShown(l);
    const href = e.currentTarget.href;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => window.location.assign(href), reduce ? 0 : SLIDE);
  };

  return (
    <nav
      aria-label={t.language}
      // Même cadre que « Fermer » (maquette) : fond gris à 5 %, bordure 0.3px.
      // Arrondis concentriques : cadre 5px = pastille 3px + marge 2px.
      className={`relative isolate grid grid-cols-2 rounded-[5px] border-[0.3px] border-[#d9d9d9] bg-muted/5 p-[2px] text-[12px] ${className}`}
    >
      <span
        aria-hidden
        className={`absolute inset-y-[2px] left-[2px] -z-10 w-[calc(50%-2px)] rounded-[3px] bg-white shadow-[0_0_0_0.5px_rgba(110,111,111,0.25),0_1px_2px_rgba(41,41,41,0.06)] transition-transform duration-500 ease-[var(--ease-expo-out)] ${
          shown === locales[1] ? "translate-x-full" : "translate-x-0"
        }`}
      />
      {locales.map((l) => (
        <a
          key={l}
          href={localePath(l, path)}
          hrefLang={l}
          lang={l}
          aria-current={l === lang ? "true" : undefined}
          onClick={(e) => go(e, l)}
          data-click-sound
          className={`flex h-5 items-center justify-center px-[7px] transition-colors duration-300 ease-[var(--ease-power2-out)] ${
            l === shown ? "text-foreground" : "text-muted hover:text-foreground"
          }`}
        >
          {l.toUpperCase()}
        </a>
      ))}
    </nav>
  );
}
