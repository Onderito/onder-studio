/*
 * Convertit la photo de profil en grille de densités pour l'entrée du site.
 * À relancer si public/images/avatar.webp change : node scripts/portrait-ascii.mjs
 */
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const COLS = 100;
const ROWS = 60; // une lettre est plus haute que large : 100 × 60 donne un carré

const image = sharp("public/images/avatar.webp").flatten({ background: "#fff" });
const { width, height } = await image.metadata();
// Même cadrage que la vignette de l'accueil (top: -55.21 %, height: 181.53 %).
const { data, info } = await image
  .extract({ left: 0, top: Math.round((height * 0.5521) / 1.8153), width, height: Math.min(width, Math.round(height / 1.8153)) })
  .greyscale()
  .resize(COLS, ROWS, { fit: "fill" })
  .raw()
  .toBuffer({ resolveWithObject: true });

const greys = Array.from({ length: COLS * ROWS }, (_, i) => data[i * info.channels]);
const darkest = [...greys].sort((a, b) => a - b)[Math.floor(greys.length * 0.01)];
const levels = greys
  .map((v) => Math.round(Math.min(1, Math.max(0, (250 - v) / (250 - darkest))) ** 0.75 * 9))
  .join("");
const rows = levels.match(new RegExp(`.{${COLS}}`, "g")).map((r) => `  "${r}" +`);
rows[rows.length - 1] = rows.at(-1).replace(" +", ";");

writeFileSync(
  "app/content/portrait-ascii.ts",
  `/** Portrait en ${COLS} × ${ROWS} densités, de 0 (vide) à 9 (très foncé). Généré par scripts/portrait-ascii.mjs. */
export const COLS = ${COLS};
export const ROWS = ${ROWS};
export const PORTRAIT =
${rows.join("\n")}
`,
);
