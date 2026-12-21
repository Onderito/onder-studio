/* eslint-disable @next/next/no-img-element -- SVG décoratifs (lignes guides) */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LangToggle from "../../components/LangToggle";
import LegalContent, { legalCopy } from "../../components/LegalContent";
import Logo from "../../components/Logo";
import PageReveal from "../../components/PageReveal";
import { ui } from "../../content/ui";
import { hasLocale, localePath } from "../../i18n";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/mentions-legales">): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: legalCopy[lang === "en" ? "en" : "fr"].title,
    alternates: { languages: { fr: "/mentions-legales", en: "/en/mentions-legales" } },
  };
}

/** Mentions légales : même colonne, mêmes lignes guides et même typographie que l'accueil. */
export default async function LegalPage({ params }: PageProps<"/[lang]/mentions-legales">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = ui[lang];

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

        <LegalContent revealAttr="data-reveal" lang={lang} />
      </div>
    </main>
  );
}
