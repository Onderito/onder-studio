/*
 * Explorations personnelles : une page explicative par projet (mes choix, avec des images).
 * Chaque texte existe en français et en anglais : explorationsIn(lang) donne la liste dans une langue.
 */
import { localePath, type L, type Locale } from "../i18n";

/** Une image du projet, ou un emplacement réservé tant qu'elle n'existe pas. */
export type ExplorationImage =
  | { src: string; width: number; height: number; alt: string }
  | { placeholder: string; ratio: number };

/** Une exploration, avec ses textes dans une seule langue (ce qu'utilisent les composants). */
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
  /** Projet client : l'adresse de son site en ligne (absent pour une exploration). */
  site?: string;
};

/** Image (ou emplacement réservé) avec ses textes dans les deux langues. */
type ImageData =
  | { src: string; width: number; height: number; alt: L }
  | { placeholder: L; ratio: number };

/** La même exploration, avec ses textes dans les deux langues. */
export type ExplorationData = {
  slug: string;
  title: string;
  mark: string;
  description: L;
  intro: L;
  meta: { label: L; value: L }[];
  hero: ImageData;
  context: L<string[]>;
  choices: { title: L; text: L; image: ImageData; note?: L }[];
  takeaway: L<string[]>;
  site?: string;
};

const same = (s: string): L => ({ fr: s, en: s });

const data: ExplorationData[] = [
  {
    slug: "puffa",
    title: "Puffa",
    mark: "PU",
    description: {
      fr: "Comment je vendrais un canapé haut de gamme.",
      en: "How I’d sell a high-end sofa.",
    },
    intro: {
      fr: "Puffa, une marque de canapé fictive, autour d’une seule question, comment je vendrais un canapé haut de gamme ?",
      en: "Puffa, a fictional sofa brand, built around a single question, how would I sell a high-end sofa?",
    },
    meta: [
      { label: { fr: "Type", en: "Type" }, value: { fr: "Maquette fictive", en: "Fictional mockup" } },
      { label: { fr: "Année", en: "Year" }, value: same("2026") },
      { label: { fr: "Outils", en: "Tools" }, value: same("Midjourney, Figma") },
      { label: { fr: "Diffusion", en: "Release" }, value: { fr: "3 vidéos, Instagram et TikTok", en: "3 videos, Instagram and TikTok" } },
    ],
    hero: {
      src: "/images/explorations/puffa/apercu.webp",
      width: 1644,
      height: 1062,
      alt: {
        fr: "Page d’accueil de Puffa : le titre Sculpted for Comfort en jaune sur un canapé rouge en mohair",
        en: "Puffa homepage: the title Sculpted for Comfort in yellow over a red mohair sofa",
      },
    },
    context: {
      fr: [
        "Je voulais proposer ma direction, montrer comment, moi, je présenterais un canapé haut de gamme pour donner envie de l’acheter.",
        "Tout est resté en maquette, que j’ai mise en mouvement dans une série de trois vidéos, publiées en réels sur Instagram et sur TikTok.",
      ],
      en: [
        "I wanted to put forward my own direction, to show how I would present a high-end sofa to make people want to buy it.",
        "It all stayed a mockup, which I brought to life in a series of three videos, posted as reels on Instagram and TikTok.",
      ],
    },
    choices: [
      {
        title: { fr: "Des images générées avec Midjourney", en: "Images generated with Midjourney" },
        text: {
          fr: "Le canapé, comme la personne qui s’y endort, viennent de Midjourney. Tout passe par les prompts, et c’est là que c’est compliqué, générer de très belles images sans que ça fasse trop IA.",
          en: "The sofa, like the person falling asleep on it, comes from Midjourney. Everything goes through prompts, and that’s where it gets tricky, generating really beautiful images that don’t look too AI.",
        },
        image: {
          src: "/images/explorations/puffa/annotations.webp",
          width: 1978,
          height: 1104,
          alt: {
            fr: "Le canapé en entier, annoté à la main : Modular design, Deep comfort, Mohair texture",
            en: "The whole sofa, annotated by hand: Modular design, Deep comfort, Mohair texture",
          },
        },
        note: { fr: "Les annotations sont en Caveat", en: "The annotations are in Caveat" },
      },
      {
        title: { fr: "Fraunces, une typo qui a du caractère", en: "Fraunces, a typeface with character" },
        text: {
          fr: "Pour les titres, j’ai choisi la typo Fraunces. Elle a du caractère, et elle s’exprime très bien toute seule.",
          en: "For the headings, I chose Fraunces. It has character, and it speaks perfectly well on its own.",
        },
        image: {
          src: "/images/explorations/puffa/typographie.webp",
          width: 830,
          height: 498,
          alt: {
            fr: "Le titre Sculpted for Comfort, en grand, en Fraunces",
            en: "The title Sculpted for Comfort, set large in Fraunces",
          },
        },
      },
      {
        title: { fr: "Un seul avis, comme une vraie personne", en: "A single review, like a real person" },
        text: {
          fr: "La partie dont je suis le plus fier. Au lieu d’une liste d’avis, un seul, celui de Clara, présenté comme si c’était une personne bien réelle.",
          en: "The part I’m proudest of. Instead of a list of reviews, just one: Clara’s, presented as if she were a real person.",
        },
        image: {
          src: "/images/explorations/puffa/avis.webp",
          width: 1714,
          height: 1106,
          alt: {
            fr: "La section avis : The kind of sofa you cancel plans for, avec l’avis de Clara M.",
            en: "The review section: The kind of sofa you cancel plans for, with Clara M.’s review",
          },
        },
        note: same("Good luck getting up."),
      },
    ],
    takeaway: { fr: [], en: [] },
  },
  {
    slug: "sbcare",
    title: "SbCare",
    mark: "SB",
    description: {
      fr: "Une proposition pour mettre en valeur les produits d’une marque de soins.",
      en: "A proposal to showcase a skincare brand’s products.",
    },
    intro: {
      fr: "Une proposition pour une vraie marque de soins de la peau, avec un objectif, mettre enfin le produit en valeur.",
      en: "A proposal for a real skincare brand, with one goal, finally putting the product in the spotlight.",
    },
    meta: [
      { label: { fr: "Type", en: "Type" }, value: { fr: "Proposition à un prospect", en: "Proposal to a prospect" } },
      { label: { fr: "Année", en: "Year" }, value: same("2026") },
    ],
    hero: {
      src: "/images/explorations/sbcare/hero.webp",
      width: 1932,
      height: 1250,
      alt: {
        fr: "Hero de SbCare : Prenez soin de votre peau, naturellement, à côté d’un portrait et d’une crème",
        en: "SbCare hero: Prenez soin de votre peau, naturellement, next to a portrait and a cream",
      },
    },
    context: {
      fr: [
        "La marque existe vraiment, mais je n’ai pas travaillé avec la cliente, c’était seulement une proposition. Je ne présente donc pas son site actuel comme un « avant ».",
        "Sur son site, le produit n’était pas mis en valeur. Ici, c’était tout mon objectif.",
      ],
      en: [
        "The brand really exists, but I didn’t work with the client, it was only a proposal. So I’m not showing her current site as a “before”.",
        "On her site, the product wasn’t showcased. Here, that was my whole goal.",
      ],
    },
    choices: [
      {
        title: { fr: "Montrer qu’on s’y connaît", en: "Showing it knows its stuff" },
        text: {
          fr: "« Chaque peau est différente. » En une phrase, la marque montre qu’elle sait de quoi elle parle. On sent qu’elle connaît la peau, et on peut lui faire confiance.",
          en: "“Chaque peau est différente” (every skin is different). In one sentence, the brand shows it knows what it’s talking about. You can tell it understands skin, and you can trust it.",
        },
        image: {
          src: "/images/explorations/sbcare/texte-marque.webp",
          width: 1930,
          height: 786,
          alt: {
            fr: "Chaque peau est différente : le texte de la marque, à côté d’une photo de deux femmes et d’un soin",
            en: "Chaque peau est différente: the brand’s text, next to a photo of two women and a skincare product",
          },
        },
      },
      {
        title: { fr: "Rassurer avant de vendre", en: "Reassure before selling" },
        text: {
          fr: "Juste avant les produits, quatre repères, la livraison, le support 24/7, le suivi personnalisé et l’expertise coréenne. C’est elle qui démarque la marque. Ensuite, chaque soin a sa grande photo et son prix bien lisible.",
          en: "Right before the products, four markers, delivery, 24/7 support, personalized follow-up and Korean expertise. That expertise is what sets the brand apart. Then each product gets its own large photo and a clearly readable price.",
        },
        image: {
          src: "/images/explorations/sbcare/essentiels.webp",
          width: 1934,
          height: 1238,
          alt: {
            fr: "Découvrez nos essentiels : quatre soins en grandes photos, avec leurs prix",
            en: "Découvrez nos essentiels: four products in large photos, with their prices",
          },
        },
      },
    ],
    takeaway: { fr: [], en: [] },
  },
];

const image = (i: ImageData, lang: Locale): ExplorationImage =>
  "src" in i ? { ...i, alt: i.alt[lang] } : { ...i, placeholder: i.placeholder[lang] };

/** Des explorations (ou des projets clients, voir projects.ts) avec leurs textes dans une langue. */
export function inLang(list: ExplorationData[], lang: Locale): Exploration[] {
  return list.map((e) => ({
    slug: e.slug,
    title: e.title,
    mark: e.mark,
    description: e.description[lang],
    intro: e.intro[lang],
    meta: e.meta.map((m) => ({ label: m.label[lang], value: m.value[lang] })),
    hero: image(e.hero, lang),
    context: e.context[lang],
    choices: e.choices.map((c) => ({
      title: c.title[lang],
      text: c.text[lang],
      image: image(c.image, lang),
      note: c.note?.[lang],
    })),
    takeaway: e.takeaway[lang],
    site: e.site,
  }));
}

export const explorationsIn = (lang: Locale) => inLang(data, lang);

/** Tous les slugs (pages générées à l'avance). */
export const explorationSlugs = data.map((e) => e.slug);

export function getExploration(slug: string, lang: Locale) {
  return explorationsIn(lang).find((e) => e.slug === slug);
}

/** Adresse de la page d'une exploration, dans une langue. */
export const explorationHref = (slug: string, lang: Locale) =>
  localePath(lang, `/explorations/${slug}`);

/** Liste de l'accueil (et « autres explorations ») : avec un lien vers chaque page. */
export function explorationLinksIn(lang: Locale) {
  return explorationsIn(lang).map((e) => ({
    title: e.title,
    description: e.description,
    mark: e.mark,
    // Vignette : un fichier par exploration, au nom de son slug.
    image: `/images/projets/${e.slug}.webp`,
    href: explorationHref(e.slug, lang),
  }));
}
