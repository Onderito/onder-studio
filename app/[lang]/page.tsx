/* eslint-disable @next/next/no-img-element -- SVG décoratifs (lignes guides, séparateurs) */
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import LangToggle from "../components/LangToggle";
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

/** Textes de l'accueil, en français et en anglais (mots mis en avant avec <Hl>). */
const copy = {
  fr: {
    intro: (
      <>
        <Hl>Design engineer</Hl> indépendant. Je conçois et développe <Hl>des sites de A à Z</Hl>, de la{" "}
        <Hl>direction artistique</Hl> à la <Hl>mise en ligne</Hl>. Je travaille autant <Hl>l’identité visuelle</Hl>{" "}
        que la façon dont le site réagit et se parcourt.
      </>
    ),
    details: (
      <>
        J’accorde beaucoup d’importance aux <Hl>détails</Hl> et à la <Hl>qualité</Hl> d’exécution. Une
        typographie, une image, une interaction : chaque choix contribue à <Hl>l’ensemble</Hl>. Je veux créer des
        sites qui ont du <Hl>caractère</Hl>, et qu’on a envie d’<Hl>explorer.</Hl>
      </>
    ),
    instagram: "Tu peux me suivre sur Instagram",
    project: "Tu as un projet en tête ?",
    projectCta: "Parlons de ton site",
    projectsTitle: "Projets sélectionnés",
    projectsText: (
      <>
        Des <Hl>sites</Hl> que j’ai conçus et développés pour mes <Hl>clients</Hl>, avec une attention portée à
        leur <Hl>identité</Hl>, à leurs <Hl>besoins</Hl> et à l’expérience de leurs <Hl>visiteurs</Hl>.
      </>
    ),
    muses: "Institut de beauté, site vitrine et prise de rendez-vous.",
    kokolimo: "Chauffeur privé sur la Côte d’Azur.",
    contact: "pour me contacter",
    explorationsTitle: "Explorations personnelles",
    explorationsText: (
      <>
        Un <Hl>espace</Hl> pour tester mes idées : des <Hl>interfaces</Hl>, des <Hl>univers visuels</Hl> et des{" "}
        <Hl>interactions</Hl> que je crée librement, pour le plaisir <Hl>d’explorer</Hl>.
      </>
    ),
    servicesTitle: "Ce qu’on peut créer ensemble",
    servicesText: (
      <>
        Tu as une idée, un site à <Hl>refaire</Hl> ou un <Hl>projet</Hl> à lancer ? Je peux{" "}
        <Hl>t’accompagner</Hl> sur le <Hl>design</Hl>, le <Hl>développement</Hl> ou les <Hl>deux</Hl>. On pose une{" "}
        <Hl>direction</Hl> et je m’occupe de lui donner <Hl>vie</Hl>, jusqu’aux <Hl>dernières interactions</Hl>.
      </>
    ),
    servicesCta: "On en parle ?",
    servicesHint: ["clique sur un service,", "je t’explique tout"],
    endTitle: "Un peu plus de moi, avant qu’on se quitte",
    endText: (
      <>
        Mes <Hl>voyages</Hl>, ma <Hl>personne,</Hl> racontés en <Hl>images</Hl> et en <Hl>musique</Hl>.
      </>
    ),
    endCta: "Je prends place",
    legal: "Mentions légales",
  },
  en: {
    intro: (
      <>
        Independent <Hl>design engineer</Hl>. I design and build <Hl>websites from A to Z</Hl>, from{" "}
        <Hl>art direction</Hl> to <Hl>launch</Hl>. I work on <Hl>visual identity</Hl> as much as on how the site
        reacts and feels to browse.
      </>
    ),
    details: (
      <>
        I care a lot about <Hl>details</Hl> and the <Hl>quality</Hl> of execution. A typeface, an image, an
        interaction: every choice adds up to <Hl>the whole</Hl>. I want to create sites with <Hl>character</Hl>,
        that people want to <Hl>explore.</Hl>
      </>
    ),
    instagram: "You can follow me on Instagram",
    project: "Got a project in mind?",
    projectCta: "Let’s talk about your site",
    projectsTitle: "Selected projects",
    projectsText: (
      <>
        <Hl>Websites</Hl> I designed and built for my <Hl>clients</Hl>, with close attention to their{" "}
        <Hl>identity</Hl>, their <Hl>needs</Hl> and their <Hl>visitors</Hl>’ experience.
      </>
    ),
    muses: "Beauty salon, showcase site and online booking.",
    kokolimo: "Private driver on the French Riviera.",
    contact: "to contact me",
    explorationsTitle: "Personal explorations",
    explorationsText: (
      <>
        A <Hl>space</Hl> to test my ideas: <Hl>interfaces</Hl>, <Hl>visual worlds</Hl> and{" "}
        <Hl>interactions</Hl> I create freely, for the joy of <Hl>exploring</Hl>.
      </>
    ),
    servicesTitle: "What we can create together",
    servicesText: (
      <>
        Got an idea, a site to <Hl>redo</Hl> or a <Hl>project</Hl> to launch? I can <Hl>help you</Hl> with{" "}
        <Hl>design</Hl>, <Hl>development</Hl> or <Hl>both</Hl>. We set a <Hl>direction</Hl> and I bring it to{" "}
        <Hl>life</Hl>, down to the <Hl>last interactions</Hl>.
      </>
    ),
    servicesCta: "Shall we talk?",
    servicesHint: ["click on a service,", "I’ll explain everything"],
    endTitle: "A bit more about me, before we part ways",
    endText: (
      <>
        My <Hl>travels</Hl>, <Hl>who I am,</Hl> told through <Hl>images</Hl> and <Hl>music</Hl>.
      </>
    ),
    endCta: "Take a seat",
    legal: "Legal notice",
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
          <div className="flex items-center gap-3">
            <div className="relative h-[50px] w-[50.867px] shrink-0">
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
          <p className="mt-4 max-w-[652px] text-muted">{c.projectsText}</p>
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
              className="font-hand absolute left-[calc(100%+30px)] top-[23px] hidden w-[323px] text-muted min-[1240px]:block"
            >
              {c.contact}
              <br />
              <a href={`mailto:${EMAIL}`} className="underline [text-underline-position:from-font]">
                {EMAIL}
              </a>
            </p>
          </div>
          <p className="mt-4 max-w-[660px] text-muted">{c.explorationsText}</p>
          <div className="mt-[14px]">
            <ExplorationList />
          </div>
        </section>

        {/* Services */}
        <section data-reveal className="mt-24 flex flex-col">
          <h2 className="font-medium text-foreground">{c.servicesTitle}</h2>
          <p className="mt-4 max-w-[660px] text-muted">
            {c.servicesText}{" "}
            <a href={BOOKING} target="_blank" rel="noreferrer" className={linkClass}>
              {c.servicesCta}
            </a>
          </p>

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

        {/* Fin de page */}
        <section data-reveal className="mt-24 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex max-w-[374px] flex-col gap-4">
            <h2 className="font-medium text-foreground">{c.endTitle}</h2>
            <p className="max-w-[315px] text-muted">{c.endText}</p>
          </div>
          <Link
            href={localePath(lang, "/voyages")}
            data-click-sound
            className="flex h-[42px] min-w-[150px] shrink-0 whitespace-nowrap items-center justify-center rounded-[4px] bg-accent p-[10px] text-white transition-opacity duration-300 ease-[var(--ease-power2-out)] hover:opacity-85"
          >
            {c.endCta}
          </Link>
        </section>

        {/* Pied de page : signature à gauche, mentions légales à droite, calées sur la colonne */}
        <footer className="mt-24 flex items-center justify-between gap-4 text-[12px] text-muted">
          <p>© 2026 Önder Studio</p>
          <Link
            href={localePath(lang, "/mentions-legales")}
            data-click-sound
            className="transition-colors duration-300 ease-[var(--ease-power2-out)] hover:text-foreground"
          >
            {c.legal}
          </Link>
        </footer>
      </div>
    </main>
  );
}
