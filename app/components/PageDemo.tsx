"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { slideTo, tour, type PageSize } from "../animations/demo-page";
import { prefersReducedMotion, useGSAP } from "../animations/gsap";
import { fraunces } from "../fonts";
import DemoFooter, { DEMO_WIDTH } from "./DemoFooter";
import { useT } from "./LangProvider";

// Largeurs simulées (px) : d'un téléphone à un ordinateur.
const MOBILE = 390;
const TABLET = 768;
const DESKTOP = 1100;
// Hauteur visible de la page simulée.
const HEIGHT = 560;

const PRODUCTS = [
  { name: "Perfect Sunscreen", price: "22,90 €", image: "/images/services/demo-solaire.webp" },
  { name: "Perfect Cream", price: "32,90 €", image: "/images/services/demo-creme.webp" },
  { name: "Perfect Cleanser", price: "29,90 €", image: "/images/services/demo-nettoyant.webp" },
  { name: "Essential Glow", price: "89,99 €", image: "/images/services/demo-duo.webp" },
];

const deviceOf = (width: number) => (width >= 1000 ? "desktop" : width >= 600 ? "tablet" : "mobile");

/**
 * Démonstration du service « Développement » : une vraie page (la section produits de SbCare),
 * dessinée à taille réelle puis réduite pour tenir dans le panneau. On tire son bord droit, ou on
 * choisit un écran, et elle se réorganise (réglages dans animations/demo-page.ts).
 */
export default function PageDemo() {
  const root = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const size = useRef<PageSize>({ width: DESKTOP });
  const scale = useRef(1);
  const grab = useRef<{ x: number; width: number } | null>(null);
  const running = useRef<gsap.core.Animation | null>(null);
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const t = useT();

  /** Applique la largeur en cours, sans passer par React (elle change à chaque image). */
  const apply = () => {
    const width = Math.round(size.current.width);
    root.current?.style.setProperty("--page-width", `${width}px`);
    handle.current?.setAttribute("aria-valuenow", String(width));
    setDevice(deviceOf(width));
  };

  const { contextSafe } = useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const fit = () => {
        scale.current = el.clientWidth / DESKTOP;
        el.style.setProperty("--page-scale", String(scale.current));
      };
      fit();
      apply();
      const observer = new ResizeObserver(fit);
      observer.observe(el);
      if (!prefersReducedMotion()) running.current = tour(size.current, MOBILE, DESKTOP, apply);
      return () => observer.disconnect();
    },
    { scope: root },
  );

  const setWidth = (width: number) => {
    running.current?.kill();
    size.current.width = Math.min(DESKTOP, Math.max(MOBILE, width));
    apply();
  };

  const goTo = (width: number) => {
    if (prefersReducedMotion()) return setWidth(width);
    contextSafe(() => {
      running.current?.kill();
      running.current = slideTo(size.current, width, apply);
    })();
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    running.current?.kill();
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = { x: e.clientX, width: size.current.width };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const g = grab.current;
    if (g) setWidth(g.width + (e.clientX - g.x) / scale.current);
  };
  const onUp = () => {
    grab.current = null;
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const to = { ArrowLeft: size.current.width - 40, ArrowRight: size.current.width + 40, Home: MOBILE, End: DESKTOP }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setWidth(to);
  };

  return (
    <div ref={root} className={DEMO_WIDTH}>
      {/* La place de la page reste réservée : le texte dessous ne bouge pas. */}
      <div className="relative" style={{ height: `calc(${HEIGHT}px * var(--page-scale))` }}>
        <div
          role="img"
          aria-label={t.demoSiteAlt}
          className="absolute inset-y-0 left-0 overflow-hidden rounded-[8px] bg-white shadow-[0_0_0_0.5px_rgba(110,111,111,0.25),0_1px_2px_rgba(41,41,41,0.06)]"
          style={{ width: "calc(var(--page-width) * var(--page-scale))" }}
        >
          <div
            className="@container origin-top-left"
            style={{ width: "var(--page-width)", height: HEIGHT, transform: "scale(var(--page-scale))" }}
          >
            <SbCareSection />
          </div>
        </div>

        {/* Poignée, sur le bord droit de la page. Elle dépasse peu à droite, pour ne pas élargir le panneau sur mobile. */}
        <div
          ref={handle}
          role="slider"
          tabIndex={0}
          aria-label={t.demoWidth}
          aria-valuemin={MOBILE}
          aria-valuemax={DESKTOP}
          aria-valuenow={DESKTOP}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={onKey}
          className="group absolute inset-y-0 -ml-8 flex w-10 cursor-ew-resize touch-none select-none items-center justify-end pr-[5.5px] outline-none"
          style={{ left: "calc(var(--page-width) * var(--page-scale))" }}
        >
          <span
            aria-hidden
            className="h-10 w-[5px] rounded-full bg-accent transition-transform duration-300 ease-[var(--ease-power2-out)] group-hover:scale-y-125 group-focus-visible:scale-y-125"
          />
        </div>
      </div>

      <DemoFooter note={t.demoDragNote}>
        {([["desktop", DESKTOP], ["tablet", TABLET], ["mobile", MOBILE]] as const).map(([name, width]) => (
          <button
            key={name}
            type="button"
            onClick={() => goTo(width)}
            aria-pressed={device === name}
            className={`cursor-pointer transition-colors duration-300 ease-[var(--ease-power2-out)] hover:text-foreground ${
              device === name ? "text-foreground" : "text-muted"
            }`}
          >
            {t[name]}
          </button>
        ))}
      </DemoFooter>
    </div>
  );
}

/** La section produits de SbCare, codée. Elle s'adapte à la largeur de son cadre (@container). */
function SbCareSection() {
  return (
    <div lang="fr" className="px-6 text-[#292929] @min-[600px]:px-10">
      <div className={`${fraunces.className} flex h-[76px] items-center justify-between text-[24px]`}>
        SbCare
        <span className="hidden gap-8 text-[17px] @min-[600px]:flex">
          <span>Accueil</span>
          <span>Soins</span>
          <span>Panier</span>
        </span>
        {/* Menu réduit sur mobile */}
        <span className="flex flex-col gap-[7px] @min-[600px]:hidden">
          <span className="h-[2px] w-7 bg-current" />
          <span className="h-[2px] w-7 bg-current" />
        </span>
      </div>

      <div className="mt-4 flex flex-col gap-5 @min-[600px]:flex-row @min-[600px]:items-end @min-[600px]:justify-between">
        <p className={`${fraunces.className} text-[38px] leading-[1.1] tracking-[-0.02em] @min-[600px]:text-[44px]`}>
          Découvrez nos essentiels
        </p>
        <span className="flex h-[52px] shrink-0 items-center justify-center rounded-[8px] bg-[#67745B] px-6 text-[18px] text-white">
          Voir tous nos produits
        </span>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-x-5 gap-y-8 @min-[600px]:grid-cols-2 @min-[1000px]:grid-cols-4">
        {PRODUCTS.map((p) => (
          <div key={p.name}>
            {/* eslint-disable-next-line @next/next/no-img-element -- déjà à la bonne taille */}
            <img
              src={p.image}
              alt=""
              width={330}
              height={460}
              draggable={false}
              className="aspect-[4/5] w-full rounded-[14px] object-cover @min-[600px]:aspect-square @min-[1000px]:aspect-[4/5]"
            />
            <div className="mt-3 flex justify-between text-[18px]">
              <span>{p.name}</span>
              <span className="text-[#6E6F6F]">{p.price}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
