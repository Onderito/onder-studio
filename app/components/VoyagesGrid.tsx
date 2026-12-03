"use client";

import { useEffect, useRef, type RefObject } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useT, useVoyages } from "./LangProvider";
import type { GalleryApi } from "./VoyagesGallery";

/**
 * Placement « pas parfait » des photos dans leur colonne, repris en boucle : largeur (en %
 * de la colonne), côté où elle se cale, et espace au-dessus. Les deux colonnes ne tombent
 * jamais sur la même combinaison au même niveau, et la colonne de droite part plus bas.
 */
const PLACES = [
  { width: 100, align: "self-start", gap: 0 },
  { width: 78, align: "self-end", gap: 40 },
  { width: 90, align: "self-start", gap: 28 },
  { width: 72, align: "self-center", gap: 52 },
  { width: 96, align: "self-end", gap: 32 },
  { width: 82, align: "self-start", gap: 44 },
] as const;
/** Décalage de départ de la colonne de droite, et de son cycle de placements. */
const RIGHT_OFFSET = { top: 64, shift: 3 };

/**
 * Mode galerie sur téléphone : la toile à faire glisser se bat avec le doigt, alors les
 * photos sont posées sur deux colonnes qu'on parcourt au scroll natif, avec des tailles,
 * des calages et des espaces différents pour garder le côté libre de la galerie.
 * Un tap ouvre la photo dans le défilement, comme un clic sur la toile.
 */
export default function VoyagesGrid({
  focusIndex,
  apiRef,
  onOpen,
}: {
  /** Photo à amener à l'écran à l'arrivée (celle qu'on regardait en défilement). */
  focusIndex: number;
  apiRef: RefObject<GalleryApi | null>;
  /** Tap sur une photo : l'ouvrir dans le défilement. */
  onOpen: (index: number) => void;
}) {
  const t = useT();
  const voyages = useVoyages();
  const items = useRef<(HTMLElement | null)[]>([]);
  const images = useRef<(HTMLImageElement | null)[]>([]);

  useEffect(() => {
    // Arrivée : la photo qu'on regardait, centrée à l'écran.
    const el = items.current[focusIndex];
    if (el && focusIndex > 0) {
      const r = el.getBoundingClientRect();
      window.scrollTo(0, Math.max(0, window.scrollY + r.top + r.height / 2 - window.innerHeight / 2));
    }

    // Les photos à l'écran montent en fondu, l'une après l'autre.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const visible = items.current.filter((item): item is HTMLElement => {
        if (!item) return false;
        const r = item.getBoundingClientRect();
        return r.bottom > 0 && r.top < window.innerHeight;
      });
      gsap.fromTo(
        visible,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: 0.05, clearProps: "opacity,transform" },
      );
    }

    // Pour la bascule vers le défilement : la photo tapée, à faire grandir jusqu'à sa place.
    apiRef.current = {
      focus(index) {
        const i = index ?? focusIndex;
        const img = images.current[i];
        return img ? { index: i, rect: img.getBoundingClientRect(), src: img.currentSrc } : null;
      },
    };
    return () => {
      apiRef.current = null;
    };
    // focusIndex ne sert qu'au placement de départ.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const columns = [0, 1].map((col) => voyages.map((v, i) => ({ v, i })).filter(({ i }) => i % 2 === col));

  return (
    <div data-voyages-mode className="flex gap-5 px-4 pb-28 pt-[88px]">
      {columns.map((photos, col) => (
        <div
          key={col}
          className="flex min-w-0 flex-1 flex-col"
          style={{ paddingTop: col ? RIGHT_OFFSET.top : 0 }}
        >
          {photos.map(({ v, i }, n) => {
            const place = PLACES[(n + (col ? RIGHT_OFFSET.shift : 0)) % PLACES.length];
            return (
              <figure
                key={v.image.src}
                ref={(el) => {
                  items.current[i] = el;
                }}
                className={`m-0 ${place.align}`}
                style={{ width: `${place.width}%`, marginTop: n ? place.gap : 0 }}
              >
                <button
                  type="button"
                  data-click-sound
                  aria-label={`${t.open} ${v.detail ? `${v.place}, ${v.detail}` : v.place}`}
                  onClick={() => onOpen(i)}
                  className="block w-full rounded-[4px] outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Image
                    ref={(img) => {
                      images.current[i] = img;
                    }}
                    src={v.image.src}
                    alt={v.image.alt}
                    width={v.image.width}
                    height={v.image.height}
                    sizes="50vw"
                    priority={i < 4}
                    draggable={false}
                    // Même bordure 0.5px et même ombre que les autres modes.
                    className="block h-auto w-full rounded-[4px] shadow-[0_0_0_0.5px_rgba(110,111,111,0.25),0_1px_2px_rgba(41,41,41,0.06),0_12px_32px_-12px_rgba(41,41,41,0.12)]"
                  />
                </button>
                {/* Lieu et année sous la photo (pas de survol au doigt) */}
                <figcaption className="mt-2">
                  <span className="text-foreground">{v.place},</span>{" "}
                  <span className="text-muted">{v.year}</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      ))}
    </div>
  );
}
