/*
 * Explorations personnelles : une page explicative par projet (mes choix, avec des images).
 */

/** Une image du projet, ou un emplacement réservé tant qu'elle n'existe pas. */
export type ExplorationImage =
  | { src: string; width: number; height: number; alt: string }
  | { placeholder: string; ratio: number };

export type Exploration = {
  slug: string;
  title: string;
  /** Initiales de la vignette. */
  mark: string;
  /** Mini description (liste de l'accueil). */
  description: string;
  /** Phrase d'introduction sous le titre. */
  intro: string;
  /** Infos du projet, en ligne sous l'introduction. */
  meta: { label: string; value: string }[];
  hero: ExplorationImage;
  /** Le point de départ : pourquoi ce projet. */
  context: string[];
  /** Mes choix : un bloc par décision, avec son image et une annotation en marge. */
  choices: {
    title: string;
    text: string;
    image: ExplorationImage;
    /** Annotation manuscrite (Caveat) dans la marge, grands écrans. */
    note?: string;
  }[];
  /** Ce que j'en retiens. */
  takeaway: string[];
};

export const explorations: Exploration[] = [
  {
    slug: "puffa",
    title: "Puffa",
    mark: "PU",
    description: "Comment je vendrais un canapé haut de gamme.",
    intro:
      "Puffa, une marque de canapé fictive, autour d’une seule question : comment je vendrais un canapé haut de gamme ?",
    meta: [
      { label: "Type", value: "Maquette fictive" },
      { label: "Année", value: "2026" },
      { label: "Outils", value: "Midjourney, Figma" },
      { label: "Diffusion", value: "3 vidéos, Instagram et TikTok" },
    ],
    hero: {
      src: "/images/explorations/puffa/apercu.webp",
      width: 1644,
      height: 1062,
      alt: "Page d’accueil de Puffa : le titre Sculpted for Comfort en jaune sur un canapé rouge en mohair",
    },
    context: [
      "Je voulais proposer ma direction : comment, moi, je présenterais un canapé haut de gamme pour donner envie de l’acheter.",
      "Tout est resté en maquette, que j’ai mise en mouvement dans une série de trois vidéos, publiées en réels sur Instagram et sur TikTok.",
    ],
    choices: [
      {
        title: "Des images générées avec Midjourney",
        text: "Le canapé, comme la personne qui s’y endort, viennent de Midjourney. Tout passe par les prompts, et c’est là que c’est compliqué : générer de très belles images sans que ça fasse trop IA.",
        image: {
          src: "/images/explorations/puffa/annotations.webp",
          width: 1978,
          height: 1104,
          alt: "Le canapé en entier, annoté à la main : Modular design, Deep comfort, Mohair texture",
        },
        note: "les annotations sont en Caveat",
      },
      {
        title: "Fraunces, une typo qui a du caractère",
        text: "Pour les titres, j’ai choisi la typo Fraunces. Elle a du caractère, et elle s’exprime très bien toute seule.",
        image: {
          src: "/images/explorations/puffa/typographie.webp",
          width: 830,
          height: 498,
          alt: "Le titre Sculpted for Comfort, en grand, en Fraunces",
        },
      },
      {
        title: "Un seul avis, comme une vraie personne",
        text: "La partie dont je suis le plus fier. Au lieu d’une liste d’avis, un seul : celui de Clara, présenté comme si c’était une personne bien réelle.",
        image: {
          src: "/images/explorations/puffa/avis.webp",
          width: 1714,
          height: 1106,
          alt: "La section avis : The kind of sofa you cancel plans for, avec l’avis de Clara M.",
        },
        note: "good luck getting up.",
      },
    ],
    takeaway: [],
  },
  {
    slug: "sbcare",
    title: "SbCare",
    mark: "SB",
    description: "Une proposition pour mettre en valeur les produits d’une marque de soins.",
    intro:
      "Une proposition pour une vraie marque de soins de la peau, avec un objectif : mettre enfin le produit en valeur.",
    meta: [
      { label: "Type", value: "Proposition à un prospect" },
      { label: "Année", value: "2026" },
    ],
    hero: {
      src: "/images/explorations/sbcare/hero.webp",
      width: 1932,
      height: 1250,
      alt: "Hero de SbCare : Prenez soin de votre peau, naturellement, à côté d’un portrait et d’une crème",
    },
    context: [
      "La marque existe vraiment, mais je n’ai pas travaillé avec la cliente : c’était seulement une proposition. Je ne présente donc pas son site actuel comme un « avant ».",
      "Sur son site, le produit n’était pas mis en valeur. Ici, c’était tout mon objectif.",
    ],
    choices: [
      {
        title: "Le visuel du hero, à côté du texte",
        text: "Le petit visuel du hero revient plus bas, en grand, juste à côté du texte de la marque.",
        image: {
          src: "/images/explorations/sbcare/texte-marque.webp",
          width: 1930,
          height: 786,
          alt: "Chaque peau est différente : le texte de la marque, à côté d’une photo de deux femmes et d’un soin",
        },
      },
      {
        title: "Le produit au centre",
        text: "Chaque soin a sa grande photo, avec des vignettes pour le voir porté, et son prix bien lisible. Le produit passe avant tout le reste.",
        image: {
          src: "/images/explorations/sbcare/essentiels.webp",
          width: 1934,
          height: 1238,
          alt: "Découvrez nos essentiels : quatre soins en grandes photos, avec leurs prix",
        },
      },
    ],
    takeaway: [],
  },
];

export function getExploration(slug: string) {
  return explorations.find((e) => e.slug === slug);
}

/** Liste de l'accueil (et « autres explorations ») : avec un lien quand la page existe. */
export const explorationLinks = [
  ...explorations.map((e) => ({
    title: e.title,
    description: e.description,
    mark: e.mark,
    href: `/explorations/${e.slug}`,
  })),
];
