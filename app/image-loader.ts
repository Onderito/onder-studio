/*
 * Où le site va chercher ses images.
 *
 * Par défaut, <Image> de Next pointe sur /_next/image, un service qui redimensionne la photo
 * à la volée chez l'hébergeur. Ici, les tailles sont préparées à l'avance par `npm run images`,
 * et ce loader se contente de choisir la bonne : aucun calcul au moment de la visite, donc
 * aucun quota d'optimisation à épuiser.
 *
 * Il tourne aussi côté navigateur : il doit rester synchrone et sans accès au disque, d'où la
 * liste des largeurs importée depuis un fichier produit par le script.
 */
import { imageSizes } from "./image-sizes";

export default function imageLoader({ src, width }: { src: string; width: number }) {
  const widths = imageSizes[src];
  // Image inconnue du script (une adresse externe, par exemple) : on la sert telle quelle.
  if (!widths?.length) return src;
  // La plus petite taille préparée qui couvre le besoin ; sinon la plus grande disponible.
  const w = widths.find((x) => x >= width) ?? widths[widths.length - 1];
  return src.replace(/\.[a-z0-9]+$/i, `-${w}.webp`);
}
