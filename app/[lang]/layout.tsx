import type { Metadata } from "next";
import { Geist, Caveat } from "next/font/google";
import { notFound } from "next/navigation";
import ClickSounds from "../components/ClickSounds";
import LangProvider from "../components/LangProvider";
import Loader, { LOADER_SEEN_SCRIPT } from "../components/Loader";
import { Analytics } from "@vercel/analytics/next";
import { hasLocale, locales } from "../i18n";
import "../globals.css";

// Geist : Regular (400) et Medium (500) sur le site, Bold (700) réservé au loader.
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

// Caveat : annotations et « Studio. » du logo. Bold (700) réservé au loader.
const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["400", "700"],
});

// Une version du site par langue, générée à l'avance (français à la racine, anglais sous /en).
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

/**
 * Titre et description : ce qui s'affiche dans l'onglet, dans les résultats Google (le lien
 * bleu et les deux lignes grises dessous) et dans l'aperçu quand on partage le lien.
 */
const SEO = {
  fr: {
    title: "Önder Ulas · Design engineer indépendant",
    description:
      "Design engineer indépendant. Je conçois et développe des sites de A à Z, de la direction artistique à la mise en ligne.",
  },
  en: {
    title: "Önder Ulas · Independent design engineer",
    description:
      "Independent design engineer. I design and build websites from A to Z, from art direction to launch.",
  },
};

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const seo = SEO[lang === "en" ? "en" : "fr"];
  return {
    // Adresse du site, pour les liens absolus des images de partage (domaine de prod sur Vercel).
    metadataBase: new URL(
      process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "http://localhost:3000",
    ),
    // Les autres pages donnent juste leur nom : « Voyages · Önder Studio ».
    title: { default: seo.title, template: "%s · Önder Studio" },
    description: seo.description,
    // Indique aux moteurs de recherche l'autre langue de chaque page.
    alternates: { languages: { fr: "/", en: "/en" } },
    openGraph: {
      type: "website",
      siteName: "Önder Studio",
      title: seo.title,
      description: seo.description,
      locale: lang === "en" ? "en_US" : "fr_FR",
    },
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <html
      lang={lang}
      className={`${geist.variable} ${caveat.variable} h-full antialiased`}
      // data-loader-seen est ajouté par le script ci-dessous avant l'hydratation.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: LOADER_SEEN_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <LangProvider lang={lang}>
          <Loader />
          <ClickSounds />
          {children}
        </LangProvider>
        {/* Mesure d'audience Vercel : anonyme, sans cookie. */}
        <Analytics />
      </body>
    </html>
  );
}
