/*
 * Section « Je prends place » : mes voyages en photos.
 * Une seule liste, commune aux deux modes : l'ordre de la liste est l'index de la photo
 * (ordre du défilement), et `gallery` donne sa place sur la toile du mode galerie.
 * Chaque texte existe en français et en anglais : voyagesIn(lang) donne la liste dans une langue.
 */
import type { L, Locale } from "../i18n";

/** Bande-son : un seul morceau qui tourne pendant toute la visite. */
// EN PAUSE pour le moment (droits du morceau). Le fichier est gardé dans assets/audio/father-ocean.m4a,
// hors de public/ pour ne pas être en ligne. Pour réactiver : le remettre dans public/audio/voyages/
// et écrire ici "/audio/voyages/father-ocean.m4a" à la place de null.
export const soundtrack: string | null = null;

/** Un voyage, avec ses textes dans une seule langue (ce qu'utilisent les composants). */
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
  /**
   * Place sur la toile du mode galerie (maquette Figma « MacBook Pro 16" - 3 »), en px,
   * et taille relative de la photo (1 = taille normale) pour une galerie moins régulière.
   */
  gallery: { x: number; y: number; size?: number };
  /** Musique propre à la photo, jouée au clic en galerie (à venir). */
  track?: string;
};

/** Le même voyage, avec ses textes dans les deux langues. */
type VoyageData = Omit<Voyage, "place" | "detail" | "caption" | "image"> & {
  place: L;
  detail: L;
  caption: L<[string, string]>;
  image: Omit<Voyage["image"], "alt"> & { alt: L };
};

const photo = (name: string, width: number, height: number, fr: string, en: string) => ({
  src: `/images/voyages/galerie/${name}.webp`,
  width,
  height,
  alt: { fr, en },
});

export const voyages: VoyageData[] = [
  {
    place: { fr: "Mexique", en: "Mexico" }, year: 2025, detail: { fr: "dans l’avion", en: "on the plane" },
    caption: {
      fr: ["Mon premier voyage seul, pris sur un coup de tête.", "Une Argentine à côté de moi, on a parlé tout le vol."],
      en: ["My first solo trip, booked on a whim.", "An Argentinian woman sat next to me, we talked the whole flight."],
    },
    image: photo("img-5027", 442, 590, "Vue d’avion sur la côte mexicaine", "View of the Mexican coast from the plane"),
    gallery: { x: 1899, y: 800, size: 1.25 },
  },
  {
    place: { fr: "Koh Tao", en: "Koh Tao" }, year: 2026, detail: { fr: "l’île parfaite", en: "the perfect island" },
    caption: {
      fr: ["L’île parfaite. Dès que j’y ai mis les pieds, je me suis senti chez moi.", "Jour de plongée, avec quelques Français."],
      en: ["The perfect island. The moment I set foot there, I felt at home.", "Diving day, with a few French people."],
    },
    image: photo("img-6718", 373, 497, "Colline et plage à Koh Tao, en Thaïlande", "Hill and beach on Koh Tao, Thailand"),
    gallery: { x: 39, y: 60, size: 0.95 },
  },
  {
    place: { fr: "Holbox", en: "Holbox" }, year: 2025, detail: { fr: "la piscine", en: "the pool" },
    caption: {
      fr: ["Les rencontres magnifiques que j’ai faites là-bas.", "La photo qui me rend le plus nostalgique."],
      en: ["The wonderful people I met there.", "The photo that makes me the most nostalgic."],
    },
    image: photo("img-6976", 595, 644, "Piscine sous les palmiers à Holbox, au Mexique", "Pool under the palm trees in Holbox, Mexico"),
    gallery: { x: 186, y: 1538, size: 1.15 },
  },
  {
    place: { fr: "Da Nang", en: "Da Nang" }, year: 2026, detail: { fr: "la plage secrète", en: "the secret beach" },
    caption: {
      fr: ["Une plage pas vraiment privée. Plutôt secrète.", "Rien à raconter, elle est juste belle."],
      en: ["A beach that’s not really private. More like secret.", "Nothing to say, it’s just beautiful."],
    },
    image: photo("img-6998", 413, 535, "Coucher de soleil sur une plage au Vietnam", "Sunset over a beach in Vietnam"),
    gallery: { x: 702, y: 717, size: 1 },
  },
  {
    place: { fr: "Dalat", en: "Dalat" }, year: 2026, detail: { fr: "depuis ma chambre", en: "from my room" },
    caption: {
      fr: ["Une auberge de jeunesse,", "et cette vue depuis ma chambre."],
      en: ["A youth hostel,", "and this view from my room."],
    },
    image: photo("img-6841", 411, 547, "Vue de nuit depuis une auberge à Dalat", "Night view from a hostel in Dalat"),
    gallery: { x: 903, y: -46, size: 1.1 },
  },
  {
    place: { fr: "Hoi An", en: "Hoi An" }, year: 2026, detail: { fr: "le café aux œufs", en: "the egg coffee" },
    caption: {
      fr: ["Un café aux œufs.", "Le meilleur café que j’ai jamais goûté."],
      en: ["An egg coffee.", "The best coffee I’ve ever tasted."],
    },
    image: photo("vietnam-cafe-oeuf", 330, 440, "Café aux œufs vietnamien avec un arbre dessiné sur la mousse", "Vietnamese egg coffee with a tree drawn in the foam"),
    gallery: { x: 940, y: 1400, size: 0.75 },
  },
  {
    place: { fr: "Da Nang", en: "Da Nang" }, year: 2026, detail: { fr: "le singe", en: "the monkey" },
    caption: {
      fr: ["Bonjour, monsieur le singe.", "Vraiment bien posé, lui."],
      en: ["Hello, Mister Monkey.", "Really chilling, this one."],
    },
    image: photo("vietnam-singe", 330, 440, "Un macaque assis sur une poutre, sur fond de ciel bleu", "A macaque sitting on a beam against a blue sky"),
    gallery: { x: 2565, y: 960, size: 0.72 },
  },
  {
    place: { fr: "France", en: "France" }, year: 2026, detail: { fr: "ma campagne", en: "my countryside" },
    caption: {
      fr: ["Ma campagne.", "Celle où je marche quand j’ai besoin d’air."],
      en: ["My countryside.", "Where I walk when I need some air."],
    },
    image: photo("img-7744", 449, 577, "Chemin bordé d’arbres dans ma campagne", "Tree-lined path in my countryside"),
    gallery: { x: 1776, y: 20, size: 1 },
  },
  {
    place: { fr: "Montréal", en: "Montreal" }, year: 2025, detail: { fr: "l’allée d’arbres", en: "the tree-lined street" },
    caption: {
      fr: ["Mon premier séjour au Canada.", "Je me suis arrêté rien que pour cette allée."],
      en: ["My first time in Canada.", "I stopped just for this tree-lined street."],
    },
    image: photo("img-5360", 418, 557, "Rue embouteillée entre les arbres à Montréal", "Busy street between the trees in Montreal"),
    gallery: { x: 2565, y: 240, size: 0.9 },
  },
  {
    place: { fr: "Bali", en: "Bali" }, year: 2026, detail: { fr: "Savaya", en: "Savaya" },
    caption: {
      fr: ["Savaya, à Uluwatu.", "Je l’avais vue cent fois sur TikTok. En vrai, c’était autre chose."],
      en: ["Savaya, in Uluwatu.", "I’d seen it a hundred times on TikTok. In real life, it was something else."],
    },
    image: photo("img-7604", 403, 473, "Le cube bleu illuminé du Savaya, à Bali", "Savaya’s glowing blue cube in Bali"),
    gallery: { x: 111, y: 857, size: 1.05 },
  },
  {
    place: { fr: "Bali", en: "Bali" }, year: 2026, detail: { fr: "le bowl sucré", en: "the sweet bowl" },
    caption: {
      fr: ["Un bowl sucré à Bali.", "Très bon, et très healthy."],
      en: ["A sweet bowl in Bali.", "Really good, and really healthy."],
    },
    image: photo("bali-bol", 330, 352, "Bowl de porridge, banane et biscuit Lotus, avec un café glacé", "Porridge bowl with banana and a Lotus biscuit, with an iced coffee"),
    gallery: { x: 1392, y: 300, size: 0.7 },
  },
  {
    place: { fr: "Mes amis", en: "My friends" }, year: 2026, detail: { fr: "", en: "" },
    caption: {
      fr: ["Mes amis les plus proches.", "Rien de plus à dire."],
      en: ["My closest friends.", "Nothing more to say."],
    },
    image: photo("img-6216", 473, 355, "Photo de groupe avec mes amis les plus proches", "Group photo with my closest friends"),
    gallery: { x: 1255, y: 896, size: 1.15 },
  },
  {
    place: { fr: "Bali", en: "Bali" }, year: 2026, detail: { fr: "mon repas", en: "my meal" },
    caption: {
      fr: ["Repas bien healthyyyy,", "j’ai dû manger ça tous les jours."],
      en: ["A seriously healthyyyy meal,", "I must have eaten this every day."],
    },
    image: photo("bali-repas", 330, 587, "Assiette de riz, brocolis et brochettes de poulet grillé", "Plate of rice, broccoli and grilled chicken skewers"),
    gallery: { x: 754, y: 1748, size: 0.72 },
  },
  {
    place: { fr: "Bali", en: "Bali" }, year: 2026, detail: { fr: "le chien puni", en: "the dog in trouble" },
    caption: {
      fr: ["Je crois qu’il était puni,", "celui-là."],
      en: ["I think this one", "was being punished."],
    },
    image: photo("chien-puni", 330, 440, "Un golden retriever allongé sur le dos, attaché à un poteau", "A golden retriever lying on its back, tied to a post"),
    gallery: { x: 2867, y: 876, size: 0.8 },
  },
  {
    place: { fr: "Phuket", en: "Phuket" }, year: 2026, detail: { fr: "le jet-ski", en: "the jet ski" },
    caption: {
      fr: ["Le ciel, un jet-ski, la mer.", "Je me suis senti tellement libre."],
      en: ["The sky, a jet ski, the sea.", "I felt so free."],
    },
    image: photo("img-7255", 430, 573, "Coucher de soleil rose et jet-ski à Phuket", "Pink sunset and a jet ski in Phuket"),
    gallery: { x: 1512, y: 1538, size: 1 },
  },
  {
    place: { fr: "Bangkok", en: "Bangkok" }, year: 2026, detail: { fr: "le rooftop", en: "the rooftop" },
    caption: {
      fr: ["Un rooftop à Bangkok, de la house dans les oreilles.", "Un sentiment incroyable."],
      en: ["A rooftop in Bangkok, house music in my ears.", "An incredible feeling."],
    },
    image: photo("bangkok-rooftop", 330, 440, "Rooftop de nuit à Bangkok sous une lumière rouge, enceintes illuminées", "Bangkok rooftop at night under red light, with glowing speakers"),
    gallery: { x: 484, y: 220, size: 0.8 },
  },
  {
    place: { fr: "Bali", en: "Bali" }, year: 2026, detail: { fr: "ma boisson", en: "my drink" },
    caption: {
      fr: ["J’crois bien que c’est", "ma boisson préférée."],
      en: ["I’m pretty sure this is", "my favorite drink."],
    },
    image: photo("bali-boisson", 330, 587, "Café latte glacé dans un verre strié, sur une table en bois", "Iced latte in a fluted glass, on a wooden table"),
    gallery: { x: 1097, y: 1796, size: 0.68 },
  },
  {
    place: { fr: "Holbox", en: "Holbox" }, year: 2025, detail: { fr: "la finale", en: "the final" },
    caption: {
      fr: ["PSG 5–0 Inter. La première Ligue des champions.", "J’étais l’homme le plus heureux du monde."],
      en: ["PSG 5–0 Inter. The first Champions League.", "I was the happiest man in the world."],
    },
    image: photo("img-5265", 380, 388, "Allongé devant une fresque à Holbox, en maillot du PSG", "Lying in front of a mural in Holbox, in a PSG jersey"),
    gallery: { x: 2015, y: 1779, size: 0.85 },
  },
  {
    place: { fr: "Bali", en: "Bali" }, year: 2026, detail: { fr: "le coucher de soleil", en: "the sunset" },
    caption: {
      fr: ["Coucher de soleil", "à Bali."],
      en: ["Sunset", "in Bali."],
    },
    image: photo("bali-coucher-soleil", 330, 440, "Coucher de soleil orange sur la plage, des silhouettes au bord de l’eau", "Orange sunset over the beach, silhouettes at the water’s edge"),
    gallery: { x: 2225, y: 27, size: 0.85 },
  },
  {
    place: { fr: "New York", en: "New York" }, year: 2025, detail: { fr: "Times Square", en: "Times Square" },
    caption: {
      fr: ["Petite séance photo en plein Times Square.", "Je me sentais comme Spider-Man. Le personnage principal."],
      en: ["A little photo shoot right in Times Square.", "I felt like Spider-Man. The main character."],
    },
    image: photo("img-5f36", 453, 603, "Times Square de nuit", "Times Square at night"),
    gallery: { x: 2570, y: 1615, size: 1.2 },
  },
];

/** Les voyages avec leurs textes dans une langue. */
export function voyagesIn(lang: Locale): Voyage[] {
  return voyages.map((v) => ({
    ...v,
    place: v.place[lang],
    detail: v.detail[lang],
    caption: v.caption[lang],
    image: { ...v.image, alt: v.image.alt[lang] },
  }));
}
