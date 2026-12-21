import { Fraunces } from "next/font/google";

/*
 * Fraunces : la typographie de Puffa et de SbCare. Réservée aux démonstrations des services, qui
 * montrent ces projets ; le site, lui, reste en Helvetica. Chargée seulement quand elle s'affiche.
 */
export const fraunces = Fraunces({ subsets: ["latin"], axes: ["opsz"], preload: false });
