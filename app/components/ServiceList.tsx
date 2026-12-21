"use client";

import { useState, type ComponentType } from "react";
import { SWAP_DELAY } from "../animations/sheet";
import { getExploration, type Exploration } from "../content/explorations";
import { servicesIn, type Service } from "../content/services";
import BottomSheet, { useBottomSheet } from "./BottomSheet";
import DesignDemo, { type DemoProps } from "./DesignDemo";
import ExplorationContent from "./ExplorationContent";
import GrainImage from "./GrainImage";
import { useLang, useT } from "./LangProvider";
import MotionDemo from "./MotionDemo";
import PageDemo from "./PageDemo";
import { useHoverBar } from "./useHoverBar";

// Images en points, même traitement que les vignettes des projets.
const IMAGES = {
  pen: "/images/services/plume.webp",
  code: "/images/services/touche.webp",
  ease: "/images/services/ressort.webp",
};

// Chaque service se montre au lieu de s'expliquer : une démonstration en haut de son panneau.
const DEMOS: Record<Service["icon"], ComponentType<DemoProps>> = { pen: DesignDemo, code: PageDemo, ease: MotionDemo };

const BOOKING = "https://cal.com/ulas-onder-q7mhmp/15min";

/**
 * Liste des services : même barre de survol que les projets.
 * Au clic, le détail du service s'ouvre dans le même panneau que les explorations (voir BottomSheet).
 */
export default function ServiceList() {
  const { bar, moveTo, listProps } = useHoverBar<HTMLLIElement>();
  const lang = useLang();
  const t = useT();
  const services = servicesIn(lang);
  const sheet = useBottomSheet();
  // Le dernier service ouvert reste affiché pendant l'animation de fermeture.
  const [active, setActive] = useState<Service | null>(null);

  // Compte les ouvertures : la démonstration repart du début à chaque fois.
  const [opened, setOpened] = useState(0);
  // Projet ouvert depuis une démonstration : son panneau remplace celui du service.
  const projectSheet = useBottomSheet();
  const [project, setProject] = useState<Exploration | null>(null);
  const openProject = (slug: string) => {
    const e = getExploration(slug, lang);
    if (!e) return;
    setProject(e);
    sheet.close();
    projectSheet.open(SWAP_DELAY);
  };
  const Demo = active && DEMOS[active.icon];

  return (
    <>
      <ul className="relative isolate -mx-[10px] flex flex-col md:-mr-1" {...listProps}>
        <li ref={bar} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 rounded-[16px] bg-surface opacity-0" />
        {services.map((s) => (
          <li key={s.title}>
            {/* Même structure que les projets : vignette + titre + résumé (même hauteur, même barre). */}
            <button
              type="button"
              onClick={() => {
                setActive(s);
                setOpened((n) => n + 1);
                sheet.open();
              }}
              onPointerEnter={(e) => moveTo(e.currentTarget)}
              onFocus={(e) => moveTo(e.currentTarget)}
              aria-haspopup="dialog"
              data-click-sound
              className="flex w-full cursor-pointer items-center gap-4 rounded-[16px] p-[10px] text-left outline-none"
            >
              <ServiceIcon icon={s.icon} />
              <span className="flex flex-col gap-[2px]">
                <span className="text-foreground">{s.title}</span>
                <span className="text-muted">{s.text}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <BottomSheet sheet={sheet} label={active?.title}>
        {active && (
          <div className="flex max-w-[660px] flex-col">
            <h2 data-sheet-item className="font-medium text-foreground">
              {active.title}
            </h2>
            <p data-sheet-item className="mt-2 text-muted">
              {active.intro}
            </p>

            {Demo && (
              <div data-sheet-item className="mt-10">
                <Demo key={opened} onOpenProject={openProject} />
              </div>
            )}

            <h3 data-sheet-item className="mt-10 font-medium text-foreground">
              {t.deliverables}
            </h3>
            <ul data-sheet-item className="mt-3 flex flex-col gap-2">
              {active.deliverables.map((d) => (
                <li key={d} className="flex items-baseline gap-3 text-muted">
                  {/* Puce : le petit carré bleu, signature du site. */}
                  <span aria-hidden className="size-[5px] shrink-0 -translate-y-[3px] bg-accent" />
                  {d}
                </li>
              ))}
            </ul>

            <h3 data-sheet-item className="mt-10 font-medium text-foreground">
              {t.process}
            </h3>
            <ol data-sheet-item className="mt-3 flex flex-wrap gap-x-2 gap-y-1 text-muted">
              {active.steps.map((step, i) => (
                <li key={step} className="flex gap-2">
                  {i > 0 && <span aria-hidden>→</span>}
                  {step}
                </li>
              ))}
            </ol>

            <a
              data-sheet-item
              href={BOOKING}
              target="_blank"
              rel="noreferrer"
              className="mt-10 inline-flex h-[42px] self-start items-center justify-center rounded-[4px] bg-accent px-4 font-medium text-white transition-opacity duration-300 ease-[var(--ease-power2-out)] hover:opacity-85"
            >
              {t.letsTalk}
            </a>
          </div>
        )}
      </BottomSheet>

      <BottomSheet sheet={projectSheet} label={project?.title}>
        {project && <ExplorationContent e={project} revealAttr="data-sheet-item" lang={lang} />}
      </BottomSheet>
    </>
  );
}

/** Vignette blanche avec l'image du service, identique à celle des projets clients. */
function ServiceIcon({ icon }: { icon: Service["icon"] }) {
  return (
    <span
      aria-hidden
      className="grid size-12 shrink-0 place-items-center rounded-[6px] bg-white shadow-[0_0_0_0.5px_rgba(110,111,111,0.25),0_1px_2px_rgba(41,41,41,0.06)]"
    >
      <GrainImage src={IMAGES[icon]} size={42} />
    </span>
  );
}
