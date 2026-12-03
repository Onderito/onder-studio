"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { localePath, type Locale } from "../i18n";
import { ui } from "../content/ui";
import { voyagesIn } from "../content/voyages";

const LangContext = createContext<Locale>("fr");

/** Langue de la page, donnée par le layout à tous les composants client. */
export default function LangProvider({
  lang,
  children,
}: {
  lang: Locale;
  children: ReactNode;
}) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

/** Textes de l'interface dans la langue de la page. */
export const useT = () => ui[useLang()];

/** Adresse d'une page dans la langue courante (« / » → « /en » en anglais). */
export function useHref() {
  const lang = useLang();
  return (path: string) => localePath(lang, path);
}

/** Les voyages, avec leurs textes dans la langue de la page. */
export function useVoyages() {
  const lang = useLang();
  return useMemo(() => voyagesIn(lang), [lang]);
}
