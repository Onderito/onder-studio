"use client";

import { useRef, useState } from "react";
import { createAsciiPortrait } from "../animations/ascii-portrait";
import { gsap, prefersReducedMotion, useGSAP } from "../animations/gsap";
import { playEntry, skipEntry } from "../animations/loader";
import { triggerReveal } from "../animations/reveal-signal";
import { entryPhrase } from "../content/entry";
import { createEntrySound } from "./entry-sound";
import { useLang, useT } from "./LangProvider";
import { setSoundOn } from "./sound";

const SEEN_KEY = "onder-loader-seen";
/** Présent sur <html> quand il n'y a pas (ou plus) d'entrée à jouer. */
const SEEN_ATTR = "data-loader-seen";

/**
 * Script inline à placer dans <head> : s'exécute avant le premier affichage et marque
 * <html data-loader-seen> si l'entrée a déjà été vue dans la session, ou si on arrive sur une
 * autre page que l'accueil (lien direct vers les voyages, une exploration…).
 */
export const LOADER_SEEN_SCRIPT = `try{if(!/^\\/(en\\/?)?$/.test(location.pathname)||sessionStorage.getItem("${SEEN_KEY}")==="1")document.documentElement.setAttribute("${SEEN_ATTR}","")}catch(e){}`;

function markSeen() {
  document.documentElement.setAttribute(SEEN_ATTR, "");
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Stockage indisponible (navigation privée stricte) : l'entrée rejouera, sans gravité.
  }
}

/** Avant le clic, les lettres bougent à peine : inutile de redessiner à chaque image (secondes). */
const IDLE_FRAME = 0.1;
/** Temps pendant lequel un double clic sur « Entrer » ne passe pas l'animation (ms). */
const SKIP_AFTER = 500;

/**
 * Entrée du site : le portrait d'Önder en lettres, brouillé, avec deux boutons au centre. Au clic,
 * on plonge dans les lettres, une phrase s'écrit, puis le portrait devient net et se range à la
 * place de la photo de profil. Réglages dans animations/loader.ts, phrase dans content/entry.ts.
 */
export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const buttons = useRef<HTMLDivElement>(null);
  const enter = useRef<(withSound: boolean) => void>(() => {});
  const skip = useRef<() => void>(() => {});
  const [done, setDone] = useState(false);
  const lang = useLang();
  const t = useT();

  useGSAP(
    (_, contextSafe) => {
      const el = root.current;
      const cv = canvas.current;
      const box = buttons.current;
      if (!el || !cv || !box || !contextSafe) return;

      const html = document.documentElement;
      if (html.hasAttribute(SEEN_ATTR)) {
        triggerReveal();
        return;
      }
      if (prefersReducedMotion()) {
        markSeen();
        triggerReveal();
        setDone(true);
        return;
      }

      // Cherchés au moment de s'en servir : la page peut arriver après l'entrée (connexion lente).
      const page = () => ({
        avatar: document.querySelector<HTMLElement>("[data-entry-avatar]"),
        guides: gsap.utils.toArray<HTMLElement>("[data-guide]"),
      });
      const phrase = entryPhrase(lang);
      const portrait = createAsciiPortrait(cv, phrase, {
        buttons: box,
        logo: () => document.querySelector<HTMLElement>("[data-logo]"),
        avatar: () => page().avatar,
      });
      const sound = createEntrySound();
      let tl: gsap.core.Timeline | null = null;
      let enteredAt = 0;
      let leaving = false;

      // La page est derrière : pas de scroll tant qu'on n'est pas entré (pour le clavier, voir PageReveal).
      html.style.overflow = "hidden";
      // L'entrée révèle toujours le haut de la page, même après un rechargement.
      history.scrollRestoration = "manual";
      window.scrollTo(0, 0);

      const finish = () => {
        triggerReveal(); // sécurité : déjà déclenché pendant l'animation en temps normal
        markSeen();
        sound.stop();
        html.style.overflow = "";
        const { avatar, guides } = page();
        gsap.set([avatar, ...guides].filter(Boolean), { clearProps: "opacity" });
        setDone(true);
      };

      // Au repos : les lettres respirent.
      let last = -1;
      const idle = (time: number) => {
        if (time - last < IDLE_FRAME) return;
        last = time;
        portrait.draw();
      };
      const onResize = () => {
        portrait.resize(!tl);
        if (!tl) portrait.prepare();
        portrait.draw();
      };
      portrait.resize(true);
      portrait.draw();
      // La photo de la page, dès qu'elle est chargée.
      const photo = page().avatar?.querySelector("img");
      photo?.decode().then(
        () => {
          if (!tl) portrait.prepare();
        },
        () => {}, // photo indisponible : le portrait se range quand même
      );
      gsap.ticker.add(idle);
      window.addEventListener("resize", onResize);
      gsap.to(el, { opacity: 1, duration: 0.6, ease: "power1.out" });

      enter.current = contextSafe((withSound: boolean) => {
        if (tl) return;
        gsap.ticker.remove(idle);
        enteredAt = performance.now();
        setSoundOn(withSound); // vaut aussi pour le reste du site (voyages, clics)
        if (withSound) sound.start();
        tl = playEntry(portrait.state, phrase, {
          canvas: cv,
          buttons: box,
          ...page(),
          sound,
          draw: portrait.draw,
          onReveal: triggerReveal,
          onComplete: finish,
        });
      });

      skip.current = contextSafe(() => {
        if (!tl || leaving || performance.now() - enteredAt < SKIP_AFTER) return;
        leaving = true;
        tl.kill();
        sound.stop();
        triggerReveal();
        skipEntry({ canvas: cv, ...page() }, finish);
      });
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") skip.current();
      };
      window.addEventListener("keydown", onKey);

      return () => {
        gsap.ticker.remove(idle);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("keydown", onKey);
        sound.stop();
        html.style.overflow = "";
      };
    },
    { scope: root },
  );

  if (done) return null;

  const button =
    "cursor-pointer px-3 py-[10px] transition-opacity duration-300 ease-[var(--ease-power2-out)] hover:opacity-60";

  return (
    <div
      ref={root}
      data-loader
      className="fixed inset-0 z-50 opacity-0"
      onPointerDown={() => skip.current()}
    >
      <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
      <div ref={buttons} className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center whitespace-nowrap">
        <button type="button" onClick={() => enter.current(true)} className={`${button} font-medium text-accent`}>
          {t.enterSound}
        </button>
        <button type="button" onClick={() => enter.current(false)} className={`${button} text-muted`}>
          {t.enterSilent}
        </button>
      </div>
    </div>
  );
}
