/*
 * Section « Je prends place » : mes voyages en photos.
 * Une seule liste, commune aux deux modes : l'ordre de la liste est l'index de la photo
 * (ordre du défilement), et `gallery` donne sa place sur la toile du mode galerie.
 */

/** Bande-son : un seul morceau qui tourne pendant toute la visite. */
export const soundtrack = "/audio/voyages/father-ocean.m4a";

export type Voyage = {
  /** Lieu, en noir (ex. « Mexique »). */
  place: string;
  year: number;
  /** Précision, en gris (ex. « dans l’avion ») ; vide si le lieu se suffit (« Mes amis »). */
  detail: string;
  /** Légende affichée à droite en mode défilement. */
  caption: [string, string];
  /** Photo recadrée au format de la maquette : width/height donnent ses proportions. */
  image: { src: string; width: number; height: number; alt: string };
  /** Place sur la toile du mode galerie (maquette Figma « MacBook Pro 16" - 3 »), en px. */
  gallery: { x: number; y: number };
  /** Musique propre à la photo, jouée au clic en galerie (à venir). */
  track?: string;
};

/** Taille de la toile du mode galerie dans la maquette. */
export const GALLERY_SIZE = { width: 3023, height: 2182 };

const photo = (name: string, width: number, height: number, alt: string) => ({
  src: `/images/voyages/galerie/${name}.webp`,
  width,
  height,
  alt,
});

export const voyages: Voyage[] = [
  {
    place: "Mexique", year: 2025, detail: "dans l’avion",
    caption: ["Mon premier voyage seul, pris sur un coup de tête.", "Une Argentine à côté de moi, on a parlé tout le vol."],
    image: photo("img-5027", 442, 590, "Vue d’avion sur la côte mexicaine"),
    gallery: { x: 1800, y: 836 },
  },
  {
    place: "Thaïlande", year: 2026, detail: "Koh Tao",
    caption: ["L’île parfaite. Dès que j’y ai mis les pieds, je me suis senti chez moi.", "Jour de plongée, avec quelques Français."],
    image: photo("img-6718", 373, 497, "Colline et plage à Koh Tao, en Thaïlande"),
    gallery: { x: 40, y: 111 },
  },
  {
    place: "Mexique", year: 2025, detail: "Holbox",
    caption: ["Les rencontres magnifiques que j’ai faites là-bas.", "La photo qui me rend le plus nostalgique."],
    image: photo("img-6976", 595, 644, "Piscine sous les palmiers à Holbox, au Mexique"),
    gallery: { x: 186, y: 1538 },
  },
  {
    place: "Vietnam", year: 2026, detail: "Da Nang",
    caption: ["Une plage pas vraiment privée. Plutôt secrète.", "Rien à raconter, elle est juste belle."],
    image: photo("img-6998", 413, 535, "Coucher de soleil sur une plage au Vietnam"),
    gallery: { x: 781, y: 656 },
  },
  {
    place: "Vietnam", year: 2026, detail: "Dalat",
    caption: ["Une auberge de jeunesse,", "et cette vue depuis ma chambre."],
    image: photo("img-6841", 411, 547, "Vue de nuit depuis une auberge à Dalat"),
    gallery: { x: 901, y: -46 },
  },
  {
    place: "Vietnam", year: 2026, detail: "Hoi An",
    caption: ["Un café aux œufs.", "Le meilleur café que j’ai jamais goûté."],
    image: photo("vietnam-cafe-oeuf", 330, 440, "Café aux œufs vietnamien avec un arbre dessiné sur la mousse"),
    gallery: { x: 940, y: 1365 },
  },
  {
    place: "Vietnam", year: 2026, detail: "Da Nang",
    caption: ["Bonjour, monsieur le singe.", "Vraiment bien posé, lui."],
    image: photo("vietnam-singe", 330, 440, "Un macaque assis sur une poutre, sur fond de ciel bleu"),
    gallery: { x: 2565, y: 900 },
  },
  {
    place: "France", year: 2025, detail: "ma campagne",
    caption: ["Ma campagne.", "Celle où je marche quand j’ai besoin d’air."],
    image: photo("img-7744", 449, 577, "Chemin bordé d’arbres dans ma campagne"),
    gallery: { x: 1768, y: 51 },
  },
  {
    place: "Canada", year: 2025, detail: "Montréal",
    caption: ["Mon premier séjour au Canada.", "Je me suis arrêté rien que pour cette allée."],
    image: photo("img-5360", 418, 557, "Rue embouteillée entre les arbres à Montréal"),
    gallery: { x: 2565, y: 81 },
  },
  {
    place: "Indonésie", year: 2026, detail: "Bali",
    caption: ["Savaya, à Uluwatu.", "Je l’avais vue cent fois sur TikTok. En vrai, c’était autre chose."],
    image: photo("img-7604", 403, 473, "Le cube bleu illuminé du Savaya, à Bali"),
    gallery: { x: 111, y: 857 },
  },
  {
    place: "Indonésie", year: 2026, detail: "Bali",
    caption: ["Un bowl sucré à Bali.", "Très bon, et très healthy."],
    image: photo("bali-bol", 330, 352, "Bowl de porridge, banane et biscuit Lotus, avec un café glacé"),
    gallery: { x: 1387, y: 130 },
  },
  {
    place: "Mes amis", year: 2026, detail: "",
    caption: ["Mes amis les plus proches.", "Rien de plus à dire."],
    image: photo("img-6216", 473, 355, "Photo de groupe avec mes amis les plus proches"),
    gallery: { x: 1275, y: 896 },
  },
  {
    place: "Thaïlande", year: 2026, detail: "Phuket",
    caption: ["Le ciel, un jet-ski, la mer.", "Je me suis senti tellement libre."],
    image: photo("img-7255", 430, 573, "Coucher de soleil rose et jet-ski à Phuket"),
    gallery: { x: 1512, y: 1538 },
  },
  {
    place: "Thaïlande", year: 2026, detail: "Bangkok",
    caption: ["Un rooftop à Bangkok, de la house dans les oreilles.", "Un sentiment incroyable."],
    image: photo("bangkok-rooftop", 330, 440, "Rooftop de nuit à Bangkok sous une lumière rouge, enceintes illuminées"),
    gallery: { x: 498, y: 150 },
  },
  {
    place: "Mexique", year: 2025, detail: "Holbox",
    caption: ["PSG 5–0 Inter. La première Ligue des champions.", "J’étais l’homme le plus heureux du monde."],
    image: photo("img-5265", 380, 388, "Allongé devant une fresque à Holbox, en maillot du PSG"),
    gallery: { x: 2015, y: 1779 },
  },
  {
    place: "New York", year: 2025, detail: "Times Square",
    caption: ["Petite séance photo en plein Times Square.", "Je me sentais comme Spider-Man. Le personnage principal."],
    image: photo("img-5f36", 453, 603, "Times Square de nuit"),
    gallery: { x: 2570, y: 1615 },
  },
];
