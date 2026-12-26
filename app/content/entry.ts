import type { Locale } from "../i18n";

/**
 * La phrase de l'entrée, morceau par morceau, dans l'ordre de lecture.
 * - at : moment où il commence à s'écrire (secondes après le clic).
 * - desktop / mobile : place du centre du morceau à l'écran, de 0 à 1 (horizontal, vertical).
 */
export type EntryPhrase = { text: string; at: number; desktop: [number, number]; mobile: [number, number] }[];

const PLACES: Omit<EntryPhrase[number], "text">[] = [
  { at: 0.3, desktop: [0.25, 0.29], mobile: [0.3, 0.3] },
  { at: 0.55, desktop: [0.68, 0.37], mobile: [0.6, 0.38] },
  { at: 0.95, desktop: [0.33, 0.5], mobile: [0.32, 0.5] },
  { at: 1.25, desktop: [0.52, 0.6], mobile: [0.52, 0.59] },
];

const TEXTS: Record<Locale, string[]> = {
  fr: ["D’autres", "feront l’affaire,", "je ferai", "la différence."],
  en: ["Others", "will do,", "I will", "do it right."],
};

export const entryPhrase = (lang: Locale): EntryPhrase =>
  PLACES.map((place, i) => ({ text: TEXTS[lang][i], ...place }));
