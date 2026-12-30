/* Contenu d'une exploration ou d'un projet client : utilisé par la page d'une exploration et par les
   panneaux qui s'ouvrent depuis l'accueil. */
import Image from "next/image";
import type { Exploration, ExplorationImage } from "../content/explorations";
import { ui } from "../content/ui";
import type { Locale } from "../i18n";

/**
 * Cadre commun à toutes les images : même largeur, même hauteur, quelle que soit la capture. Elle
 * est affichée en entier au centre, sans être coupée.
 */
const FRAME =
  "flex aspect-[3/2] w-full max-w-[560px] items-center justify-center rounded-[8px] bg-surface p-3 md:p-6";

/** Image du projet, ou emplacement réservé en pointillés bleus (comme les vignettes d'exploration). */
function Visual({
  image,
  priority,
  soon,
}: {
  image: ExplorationImage;
  priority?: boolean;
  /** « image à venir », dans la langue de la page. */
  soon: string;
}) {
  if ("src" in image) {
    return (
      <div className={FRAME}>
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(min-width: 600px) 512px, 100vw"
          priority={priority}
          className="block h-auto max-h-full w-auto max-w-full rounded-[4px] shadow-[0_0_0_0.5px_rgba(110,111,111,0.25),0_1px_2px_rgba(41,41,41,0.06)]"
        />
      </div>
    );
  }
  return (
    <div
      className="relative grid aspect-[3/2] w-full max-w-[560px] place-items-center rounded-[4px] bg-surface/40"
    >
      <svg className="absolute inset-0 size-full overflow-visible" aria-hidden>
        <rect
          x="0.5"
          y="0.5"
          width="100%"
          height="100%"
          rx="3.5"
          fill="none"
          stroke="var(--accent)"
          strokeDasharray="4 3"
          style={{ width: "calc(100% - 1px)", height: "calc(100% - 1px)" }}
        />
      </svg>
      <p className="font-hand px-6 text-center text-muted">
        {soon} : {image.placeholder}
      </p>
    </div>
  );
}

/** Puce carrée bleue, comme dans le panneau des services. */
function Bullet() {
  return (
    <span aria-hidden className="mt-[7px] size-[5px] shrink-0 bg-accent" />
  );
}

/** Lien vers le site du client, dans un nouvel onglet pour ne pas quitter le portfolio. */
function SiteLink({ href, lang, className }: { href: string; lang: Locale; className: string }) {
  const t = ui[lang];
  return (
    <a href={href} target="_blank" rel="noreferrer" data-click-sound className={className}>
      {t.visitSite}
      <span className="sr-only"> ({t.newTab})</span>
    </a>
  );
}

/**
 * Le point de départ, mes choix (un bloc par décision, avec son image et une annotation en
 * marge), ce que j'en retiens. `revealAttr` : l'attribut qui fait apparaître chaque bloc
 * (data-reveal sur la page, data-sheet-item dans le panneau).
 */
export default function ExplorationContent({
  e,
  revealAttr,
  lang,
}: {
  e: Exploration;
  revealAttr: "data-reveal" | "data-sheet-item";
  lang: Locale;
}) {
  const t = ui[lang];
  const reveal = { [revealAttr]: "" };
  // Annotations en Caveat : leur propre entrée sur la page, celle des blocs dans le panneau.
  const hand = { [revealAttr === "data-reveal" ? "data-reveal-hand" : "data-sheet-item"]: "" };
  return (
    <>
      {/* Présentation */}
      <section {...reveal} className="mt-[120px] flex flex-col">
        <p className="text-muted">{e.site ? t.clientProject : t.personalExploration}</p>
        <h1 className="mt-[2px] font-medium text-foreground">{e.title}</h1>
        <p className="mt-2 max-w-[660px] text-muted">{e.intro}</p>
        {/* Infos du projet */}
        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          {e.meta.map((m) => (
            <div key={m.label} className="flex flex-col gap-[2px]">
              <dt className="text-muted">{m.label}</dt>
              <dd className="text-foreground">{m.value}</dd>
            </div>
          ))}
        </dl>
        {e.site && (
          <SiteLink
            href={e.site}
            lang={lang}
            className="mt-8 self-start text-accent underline decoration-from-font [text-underline-position:from-font] transition-opacity duration-300 ease-[var(--ease-power2-out)] hover:opacity-70"
          />
        )}
      </section>

      <figure {...reveal} className="mt-12">
        <Visual image={e.hero} priority soon={t.imageSoon} />
      </figure>

      {/* Le point de départ */}
      <section {...reveal} className="mt-24 flex flex-col">
        <h2 className="font-medium text-foreground">{t.startingPoint}</h2>
        {e.context.map((t, i) => (
          <p key={i} className={`${i === 0 ? "mt-2" : "mt-4"} max-w-[660px] text-muted`}>
            {t}
          </p>
        ))}
      </section>

      {/* Mes choix */}
      <section {...reveal} className="mt-24 flex flex-col">
        <h2 className="font-medium text-foreground">{t.choices}</h2>
        <div className="mt-8 flex flex-col gap-16">
          {e.choices.map((c) => (
            <article key={c.title} className="flex flex-col">
              <div className="relative flex gap-3">
                <Bullet />
                <div className="flex max-w-[600px] flex-col gap-2">
                  <h3 className="text-foreground">{c.title}</h3>
                  <p className="text-muted">{c.text}</p>
                </div>
              </div>
              <figure className="relative mt-6">
                <Visual image={c.image} soon={t.imageSoon} />
                {/* Annotation à droite de l'image, quand il y a la place */}
                {c.note && (
                  <figcaption
                    {...hand}
                    className="font-hand absolute left-[584px] top-6 hidden w-[190px] text-muted min-[840px]:block"
                  >
                    {c.note}
                  </figcaption>
                )}
              </figure>
            </article>
          ))}
        </div>
      </section>

      {/* Ce que j'en retiens (section masquée tant qu'elle est vide) */}
      {e.takeaway.length > 0 && (
        <section {...reveal} className="mt-24 flex flex-col">
          <h2 className="font-medium text-foreground">{t.takeaway}</h2>
          {e.takeaway.map((t, i) => (
            <p key={i} className={`${i === 0 ? "mt-2" : "mt-4"} max-w-[660px] text-muted`}>
              {t}
            </p>
          ))}
        </section>
      )}

      {/* Projet client : la suite se passe sur son site */}
      {e.site && (
        <div {...reveal} className="mt-24 flex">
          <SiteLink
            href={e.site}
            lang={lang}
            className="flex h-[42px] min-w-[150px] items-center justify-center whitespace-nowrap rounded-[4px] bg-accent px-4 py-[10px] text-white transition-colors duration-300 ease-[var(--ease-power2-out)] hover:bg-[color-mix(in_srgb,var(--color-accent),var(--color-foreground)_25%)]"
          />
        </div>
      )}
    </>
  );
}
