/*
 * Projets clients : même forme que les explorations (le point de départ, mes choix, avec des images),
 * plus l'adresse du site en ligne. Ils s'ouvrent dans un panneau depuis l'accueil.
 * Chaque texte existe en français et en anglais : projectsIn(lang) donne la liste dans une langue.
 */
import type { Locale } from "../i18n";
import { inLang, type ExplorationData } from "./explorations";

type ProjectData = ExplorationData & { site: string };

const type = { label: { fr: "Type", en: "Type" }, value: { fr: "Site vitrine", en: "Showcase site" } };
const role = {
  label: { fr: "Mon rôle", en: "My role" },
  value: { fr: "Design et développement", en: "Design and development" },
};

const data: ProjectData[] = [
  {
    slug: "maison-des-muses",
    title: "Maison des Muses",
    mark: "MDM",
    site: "https://www.maisondesmuses-julia.com/",
    description: {
      fr: "Institut de beauté, site vitrine et prise de rendez-vous.",
      en: "Beauty salon, showcase site and online booking.",
    },
    intro: {
      fr: "L’institut de Julia, ongles et head spa japonais, dans un site qui donne l’impression d’être déjà chez elle.",
      en: "Julia’s salon, nails and Japanese head spa, in a site that makes you feel like you’re already there.",
    },
    meta: [
      type,
      role,
      { label: { fr: "Lieu", en: "Location" }, value: { fr: "Saint-Martin-sur-Nohain", en: "Saint-Martin-sur-Nohain" } },
      { label: { fr: "Année", en: "Year" }, value: { fr: "2026", en: "2026" } },
    ],
    hero: {
      src: "/images/projets/maison-des-muses/accueil.webp",
      width: 1600,
      height: 1044,
      alt: {
        fr: "Accueil de Maison des Muses, le titre en vert olive entre deux grandes fleurs, au-dessus d’une photo de Julia",
        en: "Maison des Muses homepage, the title in olive green between two large flowers, above a photo of Julia",
      },
    },
    context: {
      fr: [
        "Julia reçoit chez elle, dans une pièce qu’elle a aménagée elle-même. Quand on réserve, on choisit une prestation, mais on choisit surtout une personne.",
        "Le site devait donc la présenter, elle, avant de parler de tarifs, et donner envie de pousser la porte.",
      ],
      en: [
        "Julia welcomes her clients at home, in a room she set up herself. When you book, you pick a treatment, but above all you pick a person.",
        "So the site had to introduce her before talking about prices, and make you want to walk through the door.",
      ],
    },
    choices: [
      {
        title: { fr: "Julia d’abord", en: "Julia first" },
        text: {
          fr: "Son histoire arrive juste après l’accueil, en quatre chapitres qui défilent à l’horizontale, comme un album qu’on feuillette. On sait chez qui on va avant de voir le premier prix.",
          en: "Her story comes right after the opening, in four chapters that scroll sideways, like leafing through an album. You know who you’re visiting before you see the first price.",
        },
        image: {
          src: "/images/projets/maison-des-muses/julia.webp",
          width: 1600,
          height: 1044,
          alt: {
            fr: "Enchantée, moi c’est Julia, son histoire à côté d’une photo d’elle dans son institut",
            en: "Enchantée, moi c’est Julia (nice to meet you, I’m Julia), her story next to a photo of her in her salon",
          },
        },
        note: { fr: "Georges, son chien, a droit à son chapitre", en: "Georges, her dog, gets his own chapter" },
      },
      {
        title: { fr: "Laisser parler les ongles", en: "Letting the nails speak" },
        text: {
          fr: "Ses créations sont très colorées. Je les ai mises en grand, de chaque côté d’un titre qui reste au centre, et elles passent pendant qu’on descend. Le texte se fait petit, ce sont les photos qui donnent envie.",
          en: "Her creations are very colorful. I made them large, on either side of a title that stays in the center, and they drift past as you scroll. The text keeps quiet, the photos do the convincing.",
        },
        image: {
          src: "/images/projets/maison-des-muses/creations.webp",
          width: 1600,
          height: 1044,
          alt: {
            fr: "Des créations uniques, le titre au centre entre deux colonnes de photos d’ongles",
            en: "Des créations uniques (one-of-a-kind creations), the title centered between two columns of nail photos",
          },
        },
      },
      {
        title: { fr: "Tout dire avant de réserver", en: "Saying it all before booking" },
        text: {
          fr: "Le head spa japonais, tout le monde ne connaît pas. Chaque rituel a donc sa carte, avec le prix, la durée et ce qu’il comprend. Il ne reste qu’à réserver, en un clic vers Instagram, là où Julia échange déjà avec ses clientes.",
          en: "Not everyone knows what a Japanese head spa is. So each ritual has its own card, with the price, the duration and what’s included. All that’s left is to book, one click away on Instagram, where Julia already talks with her clients.",
        },
        image: {
          src: "/images/projets/maison-des-muses/rituel.webp",
          width: 1600,
          height: 946,
          alt: {
            fr: "La carte du rituel L’Éveil de Thalie, avec son prix, sa durée et ce qu’il comprend",
            en: "The card for the L’Éveil de Thalie ritual, with its price, duration and what it includes",
          },
        },
        note: { fr: "Chaque rituel porte le nom d’une muse", en: "Each ritual is named after a muse" },
      },
    ],
    takeaway: { fr: [], en: [] },
  },
  {
    slug: "kokolimo",
    title: "Kokolimo",
    mark: "KL",
    site: "https://kokolimo.com/",
    description: {
      fr: "Chauffeur privé sur la Côte d’Azur.",
      en: "Private driver on the French Riviera.",
    },
    intro: {
      fr: "Un service de chauffeur privé à Nice, dans un site où l’on demande son trajet dès la première seconde.",
      en: "A private driver service in Nice, in a site where you can request your ride from the very first second.",
    },
    meta: [
      type,
      role,
      { label: { fr: "Lieu", en: "Location" }, value: { fr: "Nice", en: "Nice" } },
    ],
    hero: {
      src: "/images/projets/kokolimo/accueil.webp",
      width: 1600,
      height: 842,
      alt: {
        fr: "Accueil de Kokolimo, une berline noire sur une route de bord de mer au coucher du soleil, avec la demande de devis",
        en: "Kokolimo homepage, a black car on a coastal road at sunset, with the quote request form",
      },
    },
    context: {
      fr: [
        "On cherche un chauffeur entre deux avions, souvent depuis son téléphone et parfois depuis l’étranger. On veut savoir trois choses, est-ce qu’il va où je vais, combien ça coûte, et est-ce que je peux lui faire confiance.",
        "J’ai construit la page autour de ces trois questions.",
      ],
      en: [
        "People look for a driver between two flights, often on their phone and sometimes from abroad. They want to know three things, do they go where I’m going, how much is it, and can I trust them.",
        "I built the page around those three questions.",
      ],
    },
    choices: [
      {
        title: { fr: "Le trajet avant tout le reste", en: "The ride before anything else" },
        text: {
          fr: "Départ, arrivée, date, passagers. La demande de devis est posée directement sur la grande image d’accueil, sans page à chercher ni menu à ouvrir. Celui qui est pressé a fini avant même de descendre.",
          en: "Pickup, destination, date, passengers. The quote request sits right on the opening image, with no page to look for and no menu to open. If you’re in a hurry, you’re done before you even scroll.",
        },
        image: {
          src: "/images/projets/kokolimo/devis-telephone.webp",
          width: 900,
          height: 1108,
          alt: {
            fr: "La demande de devis sur téléphone, avec le départ, l’arrivée, la date, l’heure et le nombre de passagers",
            en: "The quote request form on a phone, with pickup, destination, date, time and number of passengers",
          },
        },
        note: { fr: "Et rien à payer en ligne", en: "And nothing to pay online" },
      },
      {
        title: { fr: "Montrer les prix", en: "Showing the prices" },
        text: {
          fr: "Dans le luxe, on cache souvent les tarifs. Ici, on choisit sa destination et chaque voiture affiche son prix de départ. On compare tout de suite, et on demande son devis en sachant à quoi s’attendre.",
          en: "In luxury, prices are often hidden. Here, you pick your destination and each car shows its starting price. You can compare right away, and ask for a quote knowing what to expect.",
        },
        image: {
          src: "/images/projets/kokolimo/tarifs.webp",
          width: 1600,
          height: 1177,
          alt: {
            fr: "Les tarifs depuis l’aéroport de Nice, avec le choix de la destination et quatre Mercedes",
            en: "Prices from Nice Airport, with a choice of destination and four Mercedes cars",
          },
        },
      },
      {
        title: { fr: "La nuit et l’or", en: "Night and gold" },
        text: {
          fr: "Un bleu presque noir, des touches dorées et la Côte d’Azur au coucher du soleil. L’ambiance dit le haut de gamme, et les chiffres font le reste, en grand et faciles à lire, pour rassurer celui qui réserve de loin.",
          en: "A blue that’s almost black, touches of gold and the Riviera at sunset. The mood says high-end, and the numbers do the rest, large and easy to read, to reassure people booking from far away.",
        },
        image: {
          src: "/images/projets/kokolimo/confiance.webp",
          width: 1600,
          height: 644,
          alt: {
            fr: "Plus de 1 200 transferts privés sur la Côte d’Azur, les chiffres en doré sur un fond bleu nuit",
            en: "More than 1,200 private transfers on the Riviera, the numbers in gold on a midnight blue background",
          },
        },
      },
    ],
    takeaway: { fr: [], en: [] },
  },
];

/** Les projets clients avec leurs textes dans une langue. */
export const projectsIn = (lang: Locale) => inLang(data, lang);

/** Liste de l'accueil. Le lien est celui du site du client. */
export const projectLinksIn = (lang: Locale) =>
  data.map((p) => ({
    title: p.title,
    description: p.description[lang],
    mark: p.mark,
    // Vignette : un fichier par projet, au nom de son slug.
    image: `/images/projets/${p.slug}.webp`,
    href: p.site,
  }));
