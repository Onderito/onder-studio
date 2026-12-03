/*
 * Services proposés, et le détail affiché dans le panneau qui s'ouvre au clic.
 * Les textes existent en français et en anglais (même ordre dans les deux langues).
 */
import type { L, Locale } from "../i18n";

export type Service = {
  /** Pictogramme de la vignette (voir components/icons.tsx). */
  icon: "pen" | "code" | "ease";
  title: string;
  /** Résumé affiché dans la liste. */
  text: string;
  /** Détail affiché dans le panneau. */
  intro: string;
  forWho: string;
  deliverables: string[];
  steps: { title: string; text: string }[];
};

const icons: Service["icon"][] = ["pen", "code", "ease"];

const content: L<Omit<Service, "icon">[]> = {
  fr: [
    {
      title: "Design & direction artistique",
      text: "Définir ton univers, concevoir ton interface.",
      intro:
        "On commence par comprendre qui tu es et à qui tu t’adresses. À partir de là, je définis une direction visuelle (typographies, couleurs, images, ton) puis je conçois les pages de ton site, écran par écran, dans Figma.",
      forWho:
        "Pour toi si tu lances ton activité, si ton image ne te ressemble plus, ou si tu as déjà un développeur et qu’il te manque un design solide.",
      deliverables: [
        "Une direction artistique claire, avec ses règles",
        "Les maquettes de ton site, sur ordinateur et mobile",
        "Les principaux états et interactions, pensés dès le design",
        "Des fichiers organisés, prêts à être développés",
      ],
      steps: [
        { title: "Échange", text: "On parle de ton projet, de tes envies et de tes contraintes." },
        { title: "Direction", text: "Je te propose une direction visuelle, on l’ajuste ensemble." },
        { title: "Maquettes", text: "Je conçois les pages, tu commentes, j’affine." },
        { title: "Livraison", text: "Tu reçois des maquettes finalisées, prêtes pour le développement." },
      ],
    },
    {
      title: "Développement web",
      text: "Donner vie à ta landing page ou ta boutique.",
      intro:
        "Je transforme les maquettes (les miennes ou celles de ton designer) en un site rapide, soigné et facile à faire évoluer. Chaque détail du design est respecté, jusqu’aux espacements et aux états au survol.",
      forWho:
        "Pour toi si tu as un design prêt à être mis en ligne, ou si tu veux une landing page ou une boutique fiable, rapide et agréable à parcourir.",
      deliverables: [
        "Un site responsive, fidèle au design au pixel près",
        "De bonnes performances et un référencement de base soigné",
        "Une mise en ligne sur ton nom de domaine",
        "Un site que tu peux faire évoluer facilement",
      ],
      steps: [
        { title: "Cadrage", text: "On fait le point sur les pages, les fonctionnalités et les délais." },
        { title: "Développement", text: "Je construis le site et je te le partage au fur et à mesure." },
        { title: "Recette", text: "Tu testes, on corrige les derniers détails ensemble." },
        { title: "Mise en ligne", text: "Le site est publié, et je reste disponible après le lancement." },
      ],
    },
    {
      title: "Animations & interactions",
      text: "Apporter du mouvement, soigner chaque interaction.",
      intro:
        "Le mouvement donne du caractère à un site et le rend plus agréable à parcourir. J’ajoute des animations qui servent ton contenu : des entrées de page, des transitions, des effets au survol, toujours fluides et jamais gratuits.",
      forWho:
        "Pour toi si ton site existe déjà mais manque de vie, ou si tu veux une expérience qui marque et donne envie d’explorer.",
      deliverables: [
        "Des animations pensées pour ton contenu et ton image",
        "Des micro-interactions soignées (survols, clics, transitions)",
        "Des mouvements fluides, y compris sur mobile",
        "Le respect des préférences d’accessibilité (mouvements réduits)",
      ],
      steps: [
        { title: "Repérage", text: "On identifie les moments où le mouvement apporte vraiment quelque chose." },
        { title: "Prototype", text: "Je te montre les premières animations pour valider le ressenti." },
        { title: "Intégration", text: "Je les intègre dans ton site et j’ajuste chaque détail." },
        { title: "Finitions", text: "On peaufine les timings jusqu’à ce que tout soit naturel." },
      ],
    },
  ],
  en: [
    {
      title: "Design & art direction",
      text: "Defining your world, designing your interface.",
      intro:
        "We start by understanding who you are and who you’re talking to. From there, I define a visual direction (typefaces, colors, images, tone), then design your site’s pages, screen by screen, in Figma.",
      forWho:
        "For you if you’re launching your business, if your image no longer feels like you, or if you already have a developer and need a solid design.",
      deliverables: [
        "A clear art direction, with its rules",
        "Mockups of your site, on desktop and mobile",
        "The main states and interactions, thought through from the design stage",
        "Organized files, ready to be developed",
      ],
      steps: [
        { title: "Talk", text: "We talk about your project, your wishes and your constraints." },
        { title: "Direction", text: "I suggest a visual direction, and we adjust it together." },
        { title: "Mockups", text: "I design the pages, you comment, I refine." },
        { title: "Delivery", text: "You get finalized mockups, ready for development." },
      ],
    },
    {
      title: "Web development",
      text: "Bringing your landing page or online store to life.",
      intro:
        "I turn mockups (mine or your designer’s) into a fast, polished site that’s easy to evolve. Every detail of the design is respected, down to the spacing and hover states.",
      forWho:
        "For you if you have a design ready to go live, or if you want a landing page or online store that’s reliable, fast and pleasant to browse.",
      deliverables: [
        "A responsive site, pixel-perfect to the design",
        "Good performance and solid basic SEO",
        "Launch on your own domain name",
        "A site you can easily evolve",
      ],
      steps: [
        { title: "Scoping", text: "We go over the pages, features and timeline." },
        { title: "Development", text: "I build the site and share it with you as I go." },
        { title: "Review", text: "You test it, and we fix the last details together." },
        { title: "Launch", text: "The site goes live, and I stay available after launch." },
      ],
    },
    {
      title: "Animations & interactions",
      text: "Adding motion, polishing every interaction.",
      intro:
        "Motion gives a site character and makes it more pleasant to browse. I add animations that serve your content: page entrances, transitions, hover effects, always smooth and never gratuitous.",
      forWho:
        "For you if your site already exists but lacks life, or if you want an experience that stands out and makes people want to explore.",
      deliverables: [
        "Animations designed for your content and your image",
        "Polished micro-interactions (hovers, clicks, transitions)",
        "Smooth motion, including on mobile",
        "Respect for accessibility preferences (reduced motion)",
      ],
      steps: [
        { title: "Scouting", text: "We find the moments where motion really adds something." },
        { title: "Prototype", text: "I show you the first animations to validate the feel." },
        { title: "Integration", text: "I build them into your site and fine-tune every detail." },
        { title: "Finishing", text: "We polish the timings until everything feels natural." },
      ],
    },
  ],
};

/** Les services avec leurs textes dans une langue. */
export function servicesIn(lang: Locale): Service[] {
  return content[lang].map((s, i) => ({ ...s, icon: icons[i] }));
}
