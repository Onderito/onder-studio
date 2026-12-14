/*
 * Prépare les images servies par le site.
 *
 * Les originaux vivent dans assets/images/src (hors de public/, donc jamais servis tels quels).
 * Ce script en tire, pour chacun, les quelques largeurs dont le site a besoin, dans public/images,
 * et écrit la liste de ces largeurs dans app/image-sizes.ts.
 *
 * C'est ce qui remplace l'optimiseur d'images de Next : le site ne passe plus par /_next/image,
 * il pointe directement sur ces fichiers (voir app/image-loader.ts). Aucun redimensionnement à
 * la volée, donc aucun quota d'hébergeur à épuiser.
 *
 * Après avoir ajouté une photo dans assets/images/src : `npm run images`.
 */
import { createRequire } from "node:module";
import { mkdir, readdir, stat, writeFile, rm } from "node:fs/promises";
import { dirname, extname, join, relative } from "node:path";

const require = createRequire(import.meta.url);
const sharp = require("sharp");

const SRC = "assets/images/src";
const OUT = "public/images";
const MANIFEST = "app/image-sizes.ts";

/** Les largeurs servies. Une image n'est jamais agrandie : on s'arrête à sa taille réelle.
 *  1616 = 808 px (la photo au centre du défilement) sur un écran à deux pixels par point. */
const LADDER = [96, 240, 480, 960, 1616];
/** Qualité WebP : au-dessus, le gain visuel ne se voit plus, le poids si. */
const QUALITY = 78;

/** Tous les fichiers image sous `dir`, chemins relatifs à `dir`. */
async function walk(dir, base = dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full, base)));
    else if (/\.(webp|jpe?g|png|avif)$/i.test(entry.name)) out.push(relative(base, full));
  }
  return out;
}

const files = (await walk(SRC)).sort();
if (!files.length) throw new Error(`Aucune image dans ${SRC}`);

// On repart d'un dossier propre : une image retirée de la source disparaît aussi de public.
await rm(OUT, { recursive: true, force: true });

const manifest = {};
let total = 0;

for (const rel of files) {
  const srcPath = join(SRC, rel);
  const meta = await sharp(srcPath).metadata();
  const base = rel.slice(0, -extname(rel).length);
  // Les largeurs de l'échelle qui tiennent dans l'image, et sa largeur réelle si elle
  // est plus petite que la plus grande d'entre elles (sinon la photo n'aurait aucune variante).
  const widths = LADDER.filter((w) => w <= meta.width);
  if (!widths.length || widths.at(-1) < meta.width) {
    if (meta.width <= LADDER.at(-1)) widths.push(meta.width);
  }

  await mkdir(dirname(join(OUT, rel)), { recursive: true });
  for (const w of widths) {
    const out = join(OUT, `${base}-${w}.webp`);
    const info = await sharp(srcPath).resize({ width: w }).webp({ quality: QUALITY }).toFile(out);
    total += info.size;
  }
  manifest[`/images/${base}.webp`] = widths;
  const ko = (await Promise.all(widths.map(async (w) => Math.round((await stat(join(OUT, `${base}-${w}.webp`))).size / 1024))));
  console.log(`${base.padEnd(34)} ${String(meta.width).padStart(4)}px →`, widths.map((w, i) => `${w}:${ko[i]}Ko`).join("  "));
}

const body = `/*
 * Largeurs disponibles pour chaque image, par chemin.
 * Fichier produit par \`npm run images\` — ne pas modifier à la main.
 */

export const imageSizes: Record<string, number[]> = ${JSON.stringify(manifest, null, 2)};
`;
await writeFile(MANIFEST, body);

console.log(`\n${files.length} images, ${Object.values(manifest).flat().length} fichiers, ${(total / 1024 / 1024).toFixed(1)} Mo au total.`);
console.log(`Largeurs écrites dans ${MANIFEST}.`);
