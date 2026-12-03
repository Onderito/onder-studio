"use client";

import { usePathname } from "next/navigation";
import { localePath, locales, stripLocale } from "../i18n";
import { useLang, useT } from "./LangProvider";

/**
 * Choix de la langue « FR / EN » : la langue active en noir, l'autre en gris.
 * Chaque lien mène à la même page dans l'autre langue. Liens simples (pas de <Link>) :
 * changer de langue recharge la page, chaque langue ayant son propre layout.
 */
export default function LangToggle({ className = "" }: { className?: string }) {
  const lang = useLang();
  const t = useT();
  const path = stripLocale(usePathname());
  return (
    <nav
      aria-label={t.language}
      className={`flex h-9 items-center gap-[6px] ${className}`}
    >
      {locales.map((l, i) => (
        <span key={l} className="flex items-center gap-[6px]">
          {i > 0 && (
            <span aria-hidden className="text-muted/50">
              /
            </span>
          )}
          <a
            href={localePath(l, path)}
            hrefLang={l}
            lang={l}
            aria-current={l === lang ? "true" : undefined}
            data-click-sound
            className={`transition-colors duration-300 ease-[var(--ease-power2-out)] ${
              l === lang ? "text-foreground" : "text-muted hover:text-foreground"
            }`}
          >
            {l.toUpperCase()}
          </a>
        </span>
      ))}
    </nav>
  );
}
