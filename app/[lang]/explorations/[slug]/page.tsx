/* eslint-disable @next/next/no-img-element -- SVG décoratifs (lignes guides) */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LangToggle from "../../../components/LangToggle";
import Logo from "../../../components/Logo";
import PageReveal from "../../../components/PageReveal";
import ExplorationContent from "../../../components/ExplorationContent";
import ProjectList from "../../../components/ProjectList";
import {
  explorationHref,
  explorationLinksIn,
  explorationSlugs,
  getExploration,
} from "../../../content/explorations";
import { ui } from "../../../content/ui";
import { hasLocale, localePath, locales } from "../../../i18n";

// Pages générées à l'avance pour chaque exploration ; une adresse inconnue renvoie une 404
// (notFound plus bas : dynamicParams n'est pas compatible avec cacheComponents).
// La page attend son slug avant de s'afficher (pas de squelette de chargement) : elle reste
// générée à l'avance grâce à generateStaticParams, donc l'attente est nulle en pratique.
export const instant = false;

export function generateStaticParams() {
  return locales.flatMap((lang) =>
    explorationSlugs.map((slug) => ({ lang, slug })),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/explorations/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const e = hasLocale(lang) ? getExploration(slug, lang) : undefined;
  return e
    ? {
        title: `${e.title} · Onder Studio`,
        description: e.intro,
        alternates: {
          languages: {
            fr: explorationHref(slug, "fr"),
            en: explorationHref(slug, "en"),
          },
        },
      }
    : {};
}

/**
 * Page d'une exploration personnelle : le point de départ, mes choix (un bloc par décision,
 * avec son image et une annotation en marge), ce que j'en retiens.
 * Même colonne, mêmes lignes guides et même typographie que l'accueil.
 */
export default async function ExplorationPage({
  params,
}: PageProps<"/[lang]/explorations/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const e = getExploration(slug, lang);
  if (!e) notFound();
  const t = ui[lang];
  const others = explorationLinksIn(lang).filter((l) => l.title !== e.title);

  return (
    <main className="relative mx-auto w-full max-w-[808px] px-4 pb-[34px] pt-6 md:pl-[18px] md:pr-3">
      <PageReveal />
      {/* Lignes guides pointillées sur les bords de la colonne */}
      {["left-0", "right-0"].map((side) => (
        <img
          key={side}
          data-guide
          src="/svg/guide-line.svg"
          alt=""
          aria-hidden
          width={1}
          height={1836}
          className={`pointer-events-none absolute inset-y-0 ${side} hidden h-full md:block`}
        />
      ))}

      <div className="flex w-full max-w-[778px] flex-col">
        <header data-reveal className="flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-6">
            <LangToggle />
            <Link
              href={localePath(lang, "/")}
              data-click-sound
              className="text-muted transition-colors duration-300 ease-[var(--ease-power2-out)] hover:text-foreground"
            >
              {t.back}
            </Link>
          </div>
        </header>

        <ExplorationContent e={e} revealAttr="data-reveal" lang={lang} />

        {/* Autres explorations */}
        {others.length > 0 && (
          <section data-reveal className="mt-24 flex flex-col">
            <h2 className="font-medium text-foreground">{t.otherExplorations}</h2>
            <div className="mt-[14px]">
              <ProjectList items={others} variant="exploration" />
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
