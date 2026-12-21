"use client";

import { useRef } from "react";
import Link from "next/link";
import { prefersReducedMotion, useGSAP } from "../animations/gsap";
import { rewriteLogo } from "../animations/logo";
import { useHref, useT } from "./LangProvider";
import { STUDIO_STROKES } from "./studio-path";

/*
 * « Studio. » est dessiné dans le même repère que le loader (Caveat 72px, viewBox 160 × 92),
 * réduit à 16px : échelle 16/72. Le texte et les tracés du stylo restent alignés.
 */
const SCALE = 16 / 72;

/**
 * Logo « Önder Studio. » de la navigation.
 * « Studio. » est superposé au-dessus de « Önder », comme dans le loader.
 * Au survol, seul « Studio. » s'anime : il s'efface puis se réécrit au stylo. « Önder » ne bouge pas.
 */
export default function Logo() {
  const root = useRef<HTMLAnchorElement>(null);
  const studio = useRef<SVGSVGElement>(null);
  const pens = useRef<(SVGPathElement | null)[]>([]);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const href = useHref();
  const t = useT();

  const { contextSafe } = useGSAP({ scope: root });
  const replay = () => {
    const svg = studio.current;
    if (!svg || tl.current?.isActive() || prefersReducedMotion()) return;
    contextSafe(() => {
      tl.current = rewriteLogo(svg, pens.current.filter((p) => p !== null));
    })();
  };

  return (
    <Link
      ref={root}
      href={href("/")}
      onPointerEnter={replay}
      data-click-sound
      className="inline-grid font-medium"
      aria-label={t.logoLabel}
    >
      <span aria-hidden className="col-start-1 row-start-1 mt-[3px] text-[20px] tracking-[-0.8px] text-foreground">
        Önder
      </span>

      {/* « Studio. » posé au-dessus de « der » : ligne de base 14px au-dessus de celle de « Önder », et départ à 66 % de sa largeur, comme dans le loader. */}
      <span data-reveal-hand className="col-start-1 row-start-1 ml-[35px] -mt-[6.3px] self-start text-accent">
        <svg
          ref={studio}
          data-logo-studio
          aria-hidden
          viewBox="0 0 160 92"
          width={160 * SCALE}
          height={92 * SCALE}
          className="block overflow-visible"
        >
          <defs>
            <mask id="logo-studio-pen" maskUnits="userSpaceOnUse" x="-10" y="-10" width="180" height="112">
              {STUDIO_STROKES.map((d, i) => (
                <path
                  key={d}
                  ref={(el) => {
                    pens.current[i] = el;
                  }}
                  data-logo-pen
                  d={d}
                  fill="none"
                  stroke="#fff"
                  strokeWidth={10}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
            </mask>
          </defs>
          <text
            x={0}
            y={69}
            mask="url(#logo-studio-pen)"
            fill="currentColor"
            style={{ fontFamily: "var(--font-caveat)", fontWeight: 400, fontSize: 72, letterSpacing: -2.88 }}
          >
            Studio.
          </text>
        </svg>
      </span>
    </Link>
  );
}
