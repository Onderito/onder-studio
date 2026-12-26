/* eslint-disable @next/next/no-img-element -- SVG décoratifs (lignes guides, séparateurs) */
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import LangToggle from "../components/LangToggle";
import LegalLink from "../components/LegalLink";
import Logo from "../components/Logo";
import PageReveal from "../components/PageReveal";
import PixelHover from "../components/PixelHover";
import ProjectList, { type ProjectItem } from "../components/ProjectList";
import ServiceList from "../components/ServiceList";
import ExplorationList from "../components/ExplorationList";
import { hasLocale, localePath } from "../i18n";
import type { ReactNode } from "react";

const EMAIL = "ulas.onder07@gmail.com";
// Prise de rendez-vous (15 min) : destination de tous les CTA.
const BOOKING = "https://cal.com/ulas-onder-q7mhmp/15min";
const INSTAGRAM = "https://www.instagram.com/onderstudio";

/** Mot mis en avant dans un paragraphe en texte secondaire. */
function Hl({ children }: { children: ReactNode }) {
  return <span className="text-foreground">{children}</span>;
}

const linkClass =
  "text-accent underline decoration-from-font [text-underline-position:from-font] transition-opacity duration-300 ease-[var(--ease-power2-out)] hover:opacity-70";

const quietLinkClass =
  "text-foreground underline decoration-from-font [text-underline-position:from-font] transition-opacity duration-300 ease-[var(--ease-power2-out)] hover:opacity-70";

/** Textes de l'accueil, en français et en anglais (mots mis en avant avec <Hl>). */
const copy = {
  fr: {
    intro: (
      <>
        Je conçois et développe des <Hl>sites et boutiques en ligne sur mesure</Hl>, qui{" "}
        <Hl>ressemblent à ta marque</Hl>. Chaque maquette est <Hl>dessinée de zéro</Hl>, sans template, puis je
        la développe moi-même.
      </>
    ),
    details: (
      <>
        Je peux passer des heures sur une typographie ou sur la façon dont une image apparaît. Ça ne se remarque
        pas toujours, mais <Hl>ça se ressent</Hl>, on reste plus longtemps et on{" "}
        <Hl>se souvient de ta marque</Hl>.
      </>
    ),
    instagram: "Tu peux me suivre sur Instagram",
    project: "Ton site ne te ressemble pas encore ?",
    projectCta: "On en parle 15 minutes",
    projectsTitle: "Projets sélectionnés",
    projectsText: (
      <>
        Des sites <Hl>dessinés et développés</Hl> de bout en bout. Le mieux, c’est encore d’<Hl>aller les voir</Hl>.
      </>
    ),
    muses: "Institut de beauté, site vitrine et prise de rendez-vous.",
    kokolimo: "Chauffeur privé sur la Côte d’Azur.",
    contact: "Pour me contacter",
    explorationsTitle: "Explorations personnelles",
    explorationsText: (
      <>
        Personne ne m’a <Hl>confié ces projets</Hl>, mais j’aurais bien aimé. Alors je les ai{" "}
        <Hl>dessinés quand même</Hl>.
      </>
    ),
    servicesTitle: "Ce qu’on peut créer ensemble",
    servicesText: (
      <>
        Tu as un <Hl>objet à vendre</Hl>, un <Hl>lieu à montrer</Hl> ou une <Hl>histoire à raconter</Hl> ? Je
        m’occupe du design, du développement, ou des deux.
      </>
    ),
    servicesHint: ["Clique sur un service,", "je t’explique tout"],
    talkTitle: "On en parle ?",
    talkText: "Prends 15 minutes pour me raconter ton projet.",
    talkWrite: ["Tu peux aussi m’écrire à", "ou sur"],
    talkCta: "Je réserve 15 minutes",
    endTitle: "Un peu plus de moi, avant qu’on se quitte",
    endText: (
      <>
        Mes <Hl>voyages</Hl>, en <Hl>images</Hl> et en <Hl>musique</Hl>.
      </>
    ),
    endCta: "Je prends place",
  },
  en: {
    intro: (
      <>
        I design and build <Hl>custom websites and online stores</Hl> that <Hl>look like your brand</Hl>. Every design is{" "}
        <Hl>drawn from scratch</Hl>, no template, then I build it myself.
      </>
    ),
    details: (
      <>
        I can spend hours on a typeface, or on the way an image appears. You don’t always notice it, but{" "}
        <Hl>you can feel it</Hl>, people stay longer and <Hl>remember your brand</Hl>.
      </>
    ),
    instagram: "You can follow me on Instagram",
    project: "Your site doesn’t feel like you yet?",
    projectCta: "Let’s talk for 15 minutes",
    projectsTitle: "Selected projects",
    projectsText: (
      <>
        Websites <Hl>designed and built</Hl> from start to finish. The best thing is to <Hl>go and see them</Hl>.
      </>
    ),
    muses: "Beauty salon, showcase site and online booking.",
    kokolimo: "Private driver on the French Riviera.",
    contact: "To contact me",
    explorationsTitle: "Personal explorations",
    explorationsText: (
      <>
        Nobody <Hl>asked me for these projects</Hl>, but I wish they had. So I <Hl>designed them anyway</Hl>.
      </>
    ),
    servicesTitle: "What we can create together",
    servicesText: (
      <>
        Got an <Hl>object to sell</Hl>, a <Hl>place to show</Hl> or a <Hl>story to tell</Hl>? I take care of the
        design, the development, or both.
      </>
    ),
    servicesHint: ["Click on a service,", "I’ll explain everything"],
    talkTitle: "Shall we talk?",
    talkText: "Take 15 minutes to tell me about your project.",
    talkWrite: ["You can also write to me at", "or on"],
    talkCta: "Book 15 minutes",
    endTitle: "A bit more about me, before we part ways",
    endText: (
      <>
        My <Hl>travels</Hl>, in <Hl>images</Hl> and <Hl>music</Hl>.
      </>
    ),
    endCta: "Take a seat",
  },
};

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const c = copy[lang];

  // Projets : titre + mini description (les captures restent dans public/images pour plus tard).
  const clientProjects: ProjectItem[] = [
    { title: "Maison des Muses", description: c.muses, mark: "MDM", image: "/images/projets/maison-des-muses.webp", href: "https://www.maisondesmuses-julia.com/" },
    { title: "Kokolimo", description: c.kokolimo, mark: "KL", image: "/images/projets/kokolimo.webp", href: "https://kokolimo.com/" },
  ];

  return (
    <main className="relative mx-auto w-full max-w-[808px] px-4 pb-[34px] pt-6 md:pl-[18px] md:pr-3">
      <PageReveal />
      {/* Lignes guides pointillées sur les bords de la colonne */}
      <img
        data-guide
        src="/svg/guide-line.svg"
        alt=""
        aria-hidden
        width={1}
        height={1836}
        className="pointer-events-none absolute inset-y-0 left-0 hidden h-full md:block"
      />
      <img
        data-guide
        src="/svg/guide-line.svg"
        alt=""
        aria-hidden
        width={1}
        height={1836}
        className="pointer-events-none absolute inset-y-0 right-0 hidden h-full md:block"
      />

      <div className="flex w-full max-w-[778px] flex-col">
        {/* Logo : « Önder » en 20px, seule exception à la règle des 14px. La langue à droite, à sa hauteur. */}
        <header data-reveal className="flex items-center justify-between">
          <Logo />
          <LangToggle />
        </header>

        {/* Présentation */}
        <section data-reveal className="mt-[120px] flex max-w-[660px] flex-col">
          {/* data-entry-… : le portrait de l'entrée se range ici, à la place de la photo (voir Loader.tsx). */}
          <div data-entry-row className="flex items-center gap-3">
            <div data-entry-avatar className="relative h-[50px] w-[50.867px] shrink-0">
              <div className="absolute inset-0 overflow-hidden rounded-[8px] border-[0.2px] border-[rgba(110,111,111,0.2)]">
                <Image
                  src="/images/avatar.webp"
                  alt="Önder Ulas"
                  width={816}
                  height={1456}
                  priority
                  className="absolute left-0 top-[-55.21%] h-[181.53%] w-full max-w-none"
                />
                <PixelHover cell={5} />
              </div>
              <span className="absolute left-[12.65px] top-[20.3px] h-[1.65px] w-[1.75px] bg-accent" aria-hidden />
              <span className="absolute left-[30.77px] top-[25.81px] h-[1.65px] w-[1.75px] bg-accent" aria-hidden />
            </div>
            <div className="flex flex-col gap-[2px] font-medium">
              <h1 className="text-foreground">Önder Ulas</h1>
              <p className="text-muted">Design Engineer</p>
            </div>
          </div>

          <p className="mt-8 text-muted">{c.intro}</p>
          <p className="mt-4 text-muted">{c.details}</p>
          <p className="relative mt-4">
            {/* Annotation dans la marge (grands écrans) : suit ce paragraphe, quelle que soit la taille du texte. */}
            <span
              data-reveal-hand
              className="font-hand absolute right-[calc(100%+37px)] top-[23px] hidden w-[188px] text-right text-muted min-[1240px]:block"
            >
              {c.instagram}{" "}
              <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="mt-[2px] block underline [text-underline-position:from-font]">
                @Onderstudio
              </a>
            </span>
            <span className="text-muted">{c.project}</span>{" "}
            <a href={BOOKING} target="_blank" rel="noreferrer" className={`font-medium ${linkClass}`}>
              {c.projectCta}
            </a>
          </p>
        </section>

        {/* Projets sélectionnés */}
        <section data-reveal className="mt-24 flex flex-col">
          <h2 className="font-medium text-foreground">{c.projectsTitle}</h2>
          <p className="mt-2 max-w-[652px] text-muted">{c.projectsText}</p>
          <div className="mt-[14px]">
            <ProjectList items={clientProjects} />
          </div>
        </section>

        {/* Explorations personnelles */}
        <section data-reveal className="mt-24 flex flex-col">
          <div className="relative">
            <h2 className="font-medium text-foreground">{c.explorationsTitle}</h2>
            {/* Annotation dans la marge droite (grands écrans) : suit ce titre, quelle que soit la taille du texte. */}
            <p
              data-reveal-hand
              className="font-hand absolute left-[calc(100%+30px)] top-[23px] hidden w-max text-muted min-[1240px]:block"
            >
              {c.contact}
              <br />
              <a href={`mailto:${EMAIL}`} className="underline [text-underline-position:from-font]">
                {EMAIL}
              </a>
            </p>
          </div>
          <p className="mt-2 max-w-[660px] text-muted">{c.explorationsText}</p>
          <div className="mt-[14px]">
            <ExplorationList />
          </div>
        </section>

        {/* Services */}
        <section data-reveal className="mt-24 flex flex-col">
          <h2 className="font-medium text-foreground">{c.servicesTitle}</h2>
          <p className="mt-2 max-w-[660px] text-muted">{c.servicesText}</p>

          <div className="relative mt-[30px]">
            {/* Annotation (grands écrans) : indique que les services s'ouvrent au clic. */}
            <p
              data-reveal-hand
              className="font-hand absolute right-[calc(100%+60px)] top-[24px] hidden w-[170px] text-right text-muted min-[1240px]:block"
            >
              {c.servicesHint[0]}
              <br />
              {c.servicesHint[1]}
              <svg
                aria-hidden
                width="30"
                height="14"
                viewBox="0 0 30 14"
                fill="none"
                // Flèche entre le texte et la ligne guide : elle s'arrête 8px avant la ligne, sans la franchir.
                className="absolute -right-[34px] top-[14px] text-muted"
              >
                {/* Petite flèche dessinée à la main, vers la liste */}
                <path
                  d="M1.5 4.5c5.5 4 13 5.2 23 2.8M20.6 2.8l3.9 4.3-5 2.6"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </p>
            <ServiceList />
          </div>
        </section>

        {/* Rendez-vous : le seul bouton bleu de la page, juste après les services */}
        <section data-reveal className="mt-24 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex max-w-[440px] flex-col gap-2">
            <h2 className="font-medium text-foreground">{c.talkTitle}</h2>
            <p className="text-muted">
              {c.talkText}
              <br />
              {c.talkWrite[0]}{" "}
              <a href={`mailto:${EMAIL}`} className={quietLinkClass}>
                {EMAIL}
              </a>{" "}
              {c.talkWrite[1]}{" "}
              <a href={INSTAGRAM} target="_blank" rel="noreferrer" className={quietLinkClass}>
                Instagram
              </a>
              .
            </p>
          </div>
          <a
            href={BOOKING}
            target="_blank"
            rel="noreferrer"
            data-click-sound
            className="flex h-[42px] min-w-[150px] shrink-0 items-center justify-center whitespace-nowrap rounded-[4px] bg-accent px-4 py-[10px] text-white transition-colors duration-300 ease-[var(--ease-power2-out)] hover:bg-[color-mix(in_srgb,var(--color-accent),var(--color-foreground)_25%)]"
          >
            {c.talkCta}
          </a>
        </section>

        {/* Voyages : un clin d'œil pour finir, en simple lien */}
        <section data-reveal className="mt-24 flex flex-col gap-2">
          <h2 className="font-medium text-foreground">{c.endTitle}</h2>
          <p className="text-muted">
            {c.endText}{" "}
            <Link href={localePath(lang, "/voyages")} data-click-sound className={`font-medium ${linkClass}`}>
              {c.endCta}
            </Link>
          </p>
        </section>

        {/* Pied de page : signature à gauche, mentions légales à droite, calées sur la colonne */}
        <footer className="mt-24 flex items-center justify-between gap-4 text-[12px] text-muted">
          <p>© 2026 Önder Studio</p>
          <LegalLink />
        </footer>
      </div>
    </main>
  );
}
