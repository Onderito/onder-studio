"use client";

import Link from "next/link";
import { useRef } from "react";
import { designBoard } from "../animations/demo-design";
import { prefersReducedMotion, useGSAP } from "../animations/gsap";
import { explorationHref } from "../content/explorations";
import { fraunces } from "../fonts";
import DemoFooter, { DEMO_WIDTH, demoLinkClass } from "./DemoFooter";
import { useLang, useT } from "./LangProvider";

/** `onOpenProject` : ouvre une exploration dans son panneau, à la place de celui du service. */
export type DemoProps = { onOpenProject: (slug: string) => void };

/** Couleurs de Puffa, relevées dans la maquette. `flex` : la place de chacune dans la page. */
const COLORS = [
  { hex: "#AF584C", flex: 3 },
  { hex: "#582316", flex: 2 },
  { hex: "#181818", flex: 2 },
  { hex: "#FDBA05", flex: 1 },
];

/**
 * Démonstration du service « Design » : la planche de Puffa. Les couleurs, la typographie, puis
 * la page qu'elles ont donnée (réglages dans animations/demo-design.ts).
 */
export default function DesignDemo({ onOpenProject }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);
  const t = useT();
  const lang = useLang();

  useGSAP(
    () => {
      if (root.current && !prefersReducedMotion()) designBoard(root.current);
    },
    { scope: root },
  );

  return (
    <div ref={root} className={DEMO_WIDTH}>
      {/* Couleurs et typographie côte à côte sur mobile, empilées à gauche de la page sur ordinateur. */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-[1fr_2fr] md:grid-rows-2 md:gap-x-6 md:gap-y-4">
        <figure className="flex flex-col gap-3">
          <figcaption className="text-muted">{t.demoColors}</figcaption>
          <div data-tile className="aspect-[2/1] overflow-hidden rounded-[8px] md:aspect-auto md:min-h-0 md:flex-1">
            <div data-tile-content className="flex size-full">
              {COLORS.map((c) => (
                <span key={c.hex} style={{ backgroundColor: c.hex, flex: c.flex }} />
              ))}
            </div>
          </div>
        </figure>

        <figure className="flex flex-col gap-3">
          <figcaption className="text-muted">{t.demoType}</figcaption>
          <div data-tile className="aspect-[2/1] overflow-hidden rounded-[8px] bg-[#582316] text-[#FDBA05] md:aspect-auto md:min-h-0 md:flex-1">
            <div data-tile-content className={`${fraunces.className} flex size-full items-end justify-between p-4`}>
              <span className="text-[14px] leading-none">Fraunces</span>
              <span aria-hidden className="text-[56px] leading-[0.75] tracking-[-0.04em]">
                Aa
              </span>
            </div>
          </div>
        </figure>

        <figure className="col-span-2 flex flex-col gap-3 md:col-span-1 md:col-start-2 md:row-span-2 md:row-start-1">
          <figcaption className="text-muted">{t.demoPage}</figcaption>
          <div data-tile className="overflow-hidden rounded-[8px]">
            {/* eslint-disable-next-line @next/next/no-img-element -- même fichier que la page de l'exploration */}
            <img
              data-tile-content
              src="/images/explorations/puffa/apercu.webp"
              alt={t.demoPageAlt}
              width={1644}
              height={1062}
              className="h-auto w-full"
            />
          </div>
        </figure>
      </div>

      <DemoFooter note={t.demoBoardNote}>
        <Link
          href={explorationHref("puffa", lang)}
          aria-haspopup="dialog"
          data-click-sound
          onClick={(e) => {
            // ⌘-clic, Ctrl-clic, Maj-clic : comportement normal du lien (nouvel onglet…).
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            onOpenProject("puffa");
          }}
          className={demoLinkClass}
        >
          {t.demoSeeProject}
        </Link>
      </DemoFooter>
    </div>
  );
}
