/*
 * Langues du site : le français à la racine (/voyages), l'anglais sous /en (/en/voyages).
 * Le proxy (proxy.ts) réécrit les adresses sans préfixe vers /fr, pour que toutes les pages
 * vivent sous app/[lang].
 */

export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

export const hasLocale = (l: string): l is Locale =>
  (locales as readonly string[]).includes(l);

/** Un texte dans chaque langue. */
export type L<T = string> = Record<Locale, T>;

/** Adresse d'une page dans une langue : le français sans préfixe, l'anglais sous /en. */
export function localePath(lang: Locale, path: string) {
  if (lang === defaultLocale) return path;
  return path === "/" ? `/${lang}` : `/${lang}${path}`;
}

/** Adresse sans préfixe de langue (/en/voyages → /voyages). */
export function stripLocale(path: string) {
  const m = path.match(/^\/(fr|en)(?=\/|$)/);
  return m ? path.slice(m[0].length) || "/" : path;
}
