import type { Metadata } from "next";
import { Geist, Caveat } from "next/font/google";
import { notFound } from "next/navigation";
import ClickSounds from "../components/ClickSounds";
import LangProvider from "../components/LangProvider";
import Loader, { LOADER_SEEN_SCRIPT } from "../components/Loader";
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

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: "Onder Studio",
    description: "Portfolio",
    // Indique aux moteurs de recherche l'autre langue de chaque page.
    alternates: { languages: { fr: "/", en: "/en" } },
    openGraph: { locale: lang === "en" ? "en_US" : "fr_FR" },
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
      </body>
    </html>
  );
}
