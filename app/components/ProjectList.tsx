"use client";

import GrainImage from "./GrainImage";
import { useHoverBar } from "./useHoverBar";

export type ProjectItem = {
  title: string;
  description: string;
  /** Monogramme affiché dans la vignette (ex. « SFC ») quand il n'y a pas d'image. */
  mark: string;
  /** Petite image monochrome sur fond transparent, 168 × 168 (prioritaire sur le monogramme). */
  image?: string;
  href?: string;
};

/*
 * Liste de projets : vignette neutre + titre + mini description.
 * Au survol, une seule barre grise par liste glisse d'un projet à l'autre (voir useHoverBar),
 * et l'image de la vignette se décompose en grain (voir GrainImage).
 *
 * Radius concentriques : barre 16px = vignette 6px + marge 10px.
 */
const PAD = 10;

export default function ProjectList({
  items,
  onOpen,
}: {
  items: ProjectItem[];
  /** Clic sur un projet qui a une page : l'ouvrir dans un panneau plutôt que d'y naviguer
   *  (le lien reste valable pour ⌘-clic / nouvel onglet). */
  onOpen?: (item: ProjectItem) => void;
}) {
  const { bar, moveTo, listProps } = useHoverBar<HTMLLIElement>();

  return (
    // Marges négatives : les vignettes restent alignées sur la colonne de texte, la barre déborde autour.
    // À droite, la colonne n'a que 12px de marge (18px à gauche) : la barre déborde de 4px seulement,
    // pour garder le même écart de 8px avec les lignes guides des deux côtés.
    <ul
      className="relative isolate -mx-[10px] flex flex-col md:-mr-1"
      {...listProps}
    >
      <li
        ref={bar}
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 rounded-[16px] bg-surface opacity-0"
      />
      {items.map((p) => (
        <li key={p.title}>
          <a
            href={p.href ?? "#"}
            // Clic sonore sur ce qui reste sur le site (pas les sites clients, qui ouvrent un onglet).
            data-click-sound={p.href && !p.href.startsWith("http") ? "" : undefined}
            onClick={(e) => {
              if (!onOpen || !p.href || p.href.startsWith("http")) return;
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0)
                return;
              e.preventDefault();
              onOpen(p);
            }}
            aria-haspopup={
              onOpen && p.href && !p.href.startsWith("http")
                ? "dialog"
                : undefined
            }
            // Sites clients : ouverts dans un nouvel onglet, pour ne pas quitter le portfolio.
            {...(p.href?.startsWith("http")
              ? { target: "_blank", rel: "noreferrer" }
              : {})}
            onPointerEnter={(e) => moveTo(e.currentTarget)}
            onFocus={(e) => moveTo(e.currentTarget)}
            className="flex items-center gap-4 rounded-[16px] outline-none"
            style={{ padding: PAD }}
          >
            {/* Vignette neutre : image ou monogramme du projet, en gris. */}
            <span
              aria-hidden
              className="relative grid size-12 shrink-0 place-items-center rounded-[6px] bg-white font-medium tracking-[-0.04em] text-muted shadow-[0_0_0_0.5px_rgba(110,111,111,0.25),0_1px_2px_rgba(41,41,41,0.06)]"
            >
              {p.image ? (
                <GrainImage src={p.image} size={42} />
              ) : (
                p.mark
              )}
            </span>
            <span className="flex flex-col gap-[2px]">
              <span className="text-foreground">{p.title}</span>
              <span className="text-muted">{p.description}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
