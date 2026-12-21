"use client";

import { useRef, useState } from "react";
import { prefersReducedMotion, useGSAP } from "../animations/gsap";
import { playLoader } from "../animations/loader";
import { triggerReveal } from "../animations/reveal-signal";
import { STUDIO_STROKES } from "./studio-path";

/*
 * Toutes les cotes viennent de la maquette Figma (Loader, 1728 × 1117),
 * exprimées en em sur une base de 150px (taille de « Önder ») pour que
 * l'ensemble se réduise proportionnellement sur petit écran.
 */
const BASE = 150;
const em = (px: number) => `${px / BASE}em`;

const SEEN_KEY = "onder-loader-seen";

function hasSeenLoader() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function markLoaderSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Stockage indisponible (navigation privée stricte) : le loader rejouera, sans gravité.
  }
}

/**
 * Script inline à placer dans <head> : s'exécute avant le premier affichage et
 * marque <html data-loader-seen> si le loader a déjà été vu dans la session,
 * pour éviter un flash du panneau bleu rendu côté serveur.
 */
export const LOADER_SEEN_SCRIPT = `try{if(sessionStorage.getItem("${SEEN_KEY}")==="1")document.documentElement.setAttribute("data-loader-seen","")}catch(e){}`;

/** Bords de la colonne de la page, si ses lignes guides sont affichées (pas sur mobile). */
function guidedColumn() {
  const guides = Array.from(document.querySelectorAll("[data-guide]"));
  const visible = guides.some((g) => getComputedStyle(g).display !== "none");
  return (visible && document.querySelector("main")?.getBoundingClientRect()) || null;
}

/** Écran d'arrivée « Önder Studio. » (réglages et déroulé dans animations/loader.ts). */
export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;

      // Une seule fois par session (onglet) : si déjà vu, LOADER_SEEN_SCRIPT a masqué
      // le loader en CSS avant le premier affichage, il n'y a rien à animer.
      if (hasSeenLoader()) {
        triggerReveal();
        return;
      }

      const html = document.documentElement;
      // Marqué vu à la fin (et non au début) : en dev, le Strict Mode lance l'effet deux fois.
      const finish = () => {
        triggerReveal(); // sécurité : déjà déclenché pendant la sortie en temps normal
        markLoaderSeen();
        html.style.overflow = "";
        setDone(true);
      };
      if (prefersReducedMotion()) {
        finish();
        return;
      }

      html.style.overflow = "hidden";
      // Le loader révèle toujours le haut de la page, même après un rechargement.
      history.scrollRestoration = "manual";
      window.scrollTo(0, 0);

      playLoader(el, { column: guidedColumn(), onReveal: triggerReveal, onComplete: finish });
      return () => {
        html.style.overflow = "";
      };
    },
    { scope: root },
  );

  if (done) return null;

  return (
    <div
      ref={root}
      data-loader
      aria-hidden
      className="fixed inset-0 z-50 flex items-center justify-center bg-accent text-background"
    >
      <div
        data-content
        className="relative"
        // Cadre ajusté à l'encre des lettres (du bord gauche du Ö au point de « Studio. »,
        // du haut de « Studio. » au bas de « Önder ») : centré par le flex, le logo l'est
        // vraiment à l'écran. Le cadre de la maquette (509 × 203.4) laissait du vide à droite
        // et en bas, ce qui décalait le logo de 35px vers la gauche et de 4px vers le haut.
        style={{ fontSize: `min(${BASE}px, 22vw)`, width: em(426.2), height: em(156) }}
      >
        {/*
          « Önder » : Helvetica Bold, dans un masque overflow: hidden ajusté aux lettres.
          La ligne fait 225px (1.5em) mais les lettres n'en occupent que 137px
          (du haut du tréma à la ligne de base) : le masque fait 152px, 8px de marge
          au-dessus du tréma, et le texte est remonté de 23.6px à l'intérieur pour
          garder exactement la même position que dans la maquette.
        */}
        <div
          data-onder
          className="absolute overflow-hidden font-bold leading-normal whitespace-nowrap"
          // Caché avant l'hydratation ; GSAP gère ensuite l'opacité.
          // paddingRight : sans lui, le masque rognait le bout du « r » (letter-spacing négatif).
          style={{ left: em(-6.3), top: em(11.2), height: em(152), paddingRight: em(10), letterSpacing: em(-6), opacity: 0 }}
          aria-label="Önder"
        >
          <div style={{ marginTop: em(-23.6) }}>
            {Array.from("Önder").map((letter, i) => (
              <span key={i} data-letter className="inline-block">
                {letter}
              </span>
            ))}
          </div>
        </div>

        {/* « Studio. » : Caveat Bold, révélé par le tracé au stylo */}
        <div className="absolute" style={{ left: em(271.7), top: em(-18.5) }}>
          <div>
            <svg
              viewBox="0 0 160 92"
              width={160}
              height={92}
              style={{ width: em(160), height: em(92), display: "block", overflow: "visible" }}
            >
              <defs>
                <mask id="studio-pen" maskUnits="userSpaceOnUse" x="-10" y="-10" width="180" height="112">
                  {STUDIO_STROKES.map((d) => (
                    <path
                      key={d}
                      data-pen
                      d={d}
                      fill="none"
                      stroke="#fff"
                      strokeWidth={10}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      visibility="hidden"
                    />
                  ))}
                </mask>
              </defs>
              <text
                x={0}
                y={69}
                mask="url(#studio-pen)"
                fill="currentColor"
                style={{
                  fontFamily: "var(--font-caveat)",
                  fontWeight: 700,
                  fontSize: 72,
                  letterSpacing: -2.88,
                }}
              >
                Studio.
              </text>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
