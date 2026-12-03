/* eslint-disable @next/next/no-img-element -- SVG décoratifs (lignes guides) */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import LangToggle from "../../components/LangToggle";
import Logo from "../../components/Logo";
import PageReveal from "../../components/PageReveal";
import { ui } from "../../content/ui";
import { hasLocale, localePath } from "../../i18n";

const EMAIL = "ulas.onder07@gmail.com";

/*
 * Mentions légales (obligatoires en France), en français et en anglais.
 * À compléter dès l'immatriculation : le numéro SIRET dans « Éditeur » (voir SIRET plus bas).
 */
const SIRET = ""; // ex. "123 456 789 00012"

const mail = (
  <a href={`mailto:${EMAIL}`} className="text-foreground underline [text-underline-position:from-font]">
    {EMAIL}
  </a>
);

const copy: Record<"fr" | "en", { title: string; sections: { title: string; body: ReactNode[] }[] }> = {
  fr: {
    title: "Mentions légales",
    sections: [
      {
        title: "Éditeur",
        body: [
          <>Ce site est édité par Önder Ulas, design engineer indépendant.</>,
          ...(SIRET ? [<>SIRET : {SIRET}</>] : []),
          <>Contact : {mail}</>,
          <>Directeur de la publication : Önder Ulas.</>,
        ],
      },
      {
        title: "Hébergement",
        body: [<>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. vercel.com</>],
      },
      {
        title: "Propriété intellectuelle",
        body: [
          <>
            Les textes, photos, visuels et le code de ce site sont ma création, sauf mention contraire. Toute
            reproduction sans mon accord est interdite.
          </>,
          <>
            Les marques citées dans les explorations (comme SbCare) appartiennent à leurs propriétaires. La musique
            de la page Voyages est utilisée avec l’autorisation de ses ayants droit.
          </>,
        ],
      },
      {
        title: "Données personnelles",
        body: [
          <>
            Ce site ne dépose aucun cookie et ne contient aucune publicité. Les visites sont comptées de façon
            anonyme avec Vercel Analytics, sans cookie ni donnée qui permette de t’identifier. Seul le réglage du
            son est gardé dans ton navigateur, le temps de ta visite.
          </>,
          <>
            Si tu prends rendez-vous, la réservation passe par Cal.com, qui traite tes informations selon sa propre
            politique de confidentialité. Pour toute question sur tes données : {mail}
          </>,
        ],
      },
    ],
  },
  en: {
    title: "Legal notice",
    sections: [
      {
        title: "Publisher",
        body: [
          <>This site is published by Önder Ulas, independent design engineer.</>,
          ...(SIRET ? [<>SIRET: {SIRET}</>] : []),
          <>Contact: {mail}</>,
          <>Publication director: Önder Ulas.</>,
        ],
      },
      {
        title: "Hosting",
        body: [<>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, United States. vercel.com</>],
      },
      {
        title: "Intellectual property",
        body: [
          <>
            The texts, photos, visuals and code of this site are my own work, unless stated otherwise. Any
            reproduction without my permission is prohibited.
          </>,
          <>
            Brands mentioned in the explorations (such as SbCare) belong to their owners. The music on the Travels
            page is used with the permission of its rights holders.
          </>,
        ],
      },
      {
        title: "Personal data",
        body: [
          <>
            This site sets no cookies and has no advertising. Visits are counted anonymously with Vercel Analytics,
            without cookies or any data that could identify you. Only your sound setting is kept in your browser, for
            the length of your visit.
          </>,
          <>
            If you book a call, the booking goes through Cal.com, which handles your information under its own privacy
            policy. For any question about your data: {mail}
          </>,
        ],
      },
    ],
  },
};

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/mentions-legales">): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: lang === "en" ? copy.en.title : copy.fr.title,
    alternates: { languages: { fr: "/mentions-legales", en: "/en/mentions-legales" } },
  };
}

/** Mentions légales : même colonne, mêmes lignes guides et même typographie que l'accueil. */
export default async function LegalPage({ params }: PageProps<"/[lang]/mentions-legales">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const c = copy[lang];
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

        <h1 data-reveal className="mt-[120px] font-medium text-foreground">
          {c.title}
        </h1>

        {c.sections.map((s) => (
          <section key={s.title} data-reveal className="mt-12 flex max-w-[660px] flex-col">
            <h2 className="font-medium text-foreground">{s.title}</h2>
            {s.body.map((p, i) => (
              <p key={i} className="mt-2 text-muted">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
