/*
 * Services proposés, et le détail affiché dans le panneau qui s'ouvre au clic.
 * Les textes existent en français et en anglais (même ordre dans les deux langues).
 */
import type { L, Locale } from "../i18n";

export type Service = {
  /** Image de la vignette (voir IMAGES dans components/ServiceList.tsx). */
  icon: "pen" | "code" | "ease";
  title: string;
  /** Résumé affiché dans la liste. */
  text: string;
  /** Détail affiché dans le panneau. */
  intro: string;
  deliverables: string[];
  /** Les étapes, affichées sur une ligne. */
  steps: string[];
};

const icons: Service["icon"][] = ["pen", "code", "ease"];

const content: L<Omit<Service, "icon">[]> = {
  fr: [
    {
      title: "Design & direction artistique",
      text: "Un univers à toi, et chaque page dessinée pour lui.",
      intro:
        "Je définis ton univers, des couleurs à la typographie, puis je dessine chaque page dans Figma.",
      deliverables: [
        "Une direction artistique claire, avec ses règles",
        "Les maquettes de ton site, sur ordinateur et mobile",
        "Les principaux états et interactions, pensés dès le design",
        "Des fichiers organisés, prêts à être développés",
      ],
      steps: ["Échange", "Direction", "Maquettes", "Livraison"],
    },
    {
      title: "Développement web",
      text: "Un site rapide, fidèle à la maquette au pixel près.",
      intro:
        "Je transforme les maquettes, les miennes ou celles de ton designer, en un site rapide et soigné sur tous les écrans.",
      deliverables: [
        "Un site responsive, fidèle au design au pixel près",
        "De bonnes performances et un référencement de base soigné",
        "Une mise en ligne sur ton nom de domaine",
        "Un site que tu peux faire évoluer facilement",
      ],
      steps: ["Cadrage", "Développement", "Recette", "Mise en ligne"],
    },
    {
      title: "Animations & interactions",
      text: "Du mouvement, seulement là où il apporte quelque chose.",
      intro:
        "J’ajoute du mouvement là où il sert ton contenu, une page qui entre, une image qui se révèle, un bouton qui répond.",
      deliverables: [
        "Des animations pensées pour ton contenu et ton image",
        "Des micro-interactions soignées (survols, clics, transitions)",
        "Des mouvements fluides, y compris sur mobile",
        "Le respect des préférences d’accessibilité (mouvements réduits)",
      ],
      steps: ["Repérage", "Prototype", "Intégration", "Finitions"],
    },
  ],
  en: [
    {
      title: "Design & art direction",
      text: "A world of your own, and every page designed for it.",
      intro:
        "I define your world, from colors to typefaces, then I design every page in Figma.",
      deliverables: [
        "A clear art direction, with its rules",
        "Mockups of your site, on desktop and mobile",
        "The main states and interactions, thought through from the design stage",
        "Organized files, ready to be developed",
      ],
      steps: ["Talk", "Direction", "Mockups", "Delivery"],
    },
    {
      title: "Web development",
      text: "A fast site, true to the design down to the pixel.",
      intro:
        "I turn mockups, mine or your designer’s, into a fast site that looks right on every screen.",
      deliverables: [
        "A responsive site, pixel-perfect to the design",
        "Good performance and solid basic SEO",
        "Launch on your own domain name",
        "A site you can easily evolve",
      ],
      steps: ["Scoping", "Development", "Review", "Launch"],
    },
    {
      title: "Animations & interactions",
      text: "Motion, only where it adds something.",
      intro:
        "I add motion where it serves your content, a page coming in, an image being revealed, a button that responds.",
      deliverables: [
        "Animations designed for your content and your image",
        "Polished micro-interactions (hovers, clicks, transitions)",
        "Smooth motion, including on mobile",
        "Respect for accessibility preferences (reduced motion)",
      ],
      steps: ["Scouting", "Prototype", "Integration", "Finishing"],
    },
  ],
};

/** Les services avec leurs textes dans une langue. */
export function servicesIn(lang: Locale): Service[] {
  return content[lang].map((s, i) => ({ ...s, icon: icons[i] }));
}
