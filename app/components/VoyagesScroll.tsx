"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { Observer } from "gsap/Observer";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { voyages as voyageData, type Voyage } from "../content/voyages";
import { useT, useVoyages } from "./LangProvider";
import FocusBlur from "./FocusBlur";
import { createWheelGesture } from "./wheel-gesture";

/** Largeur de l'image au centre ; les autres sont réduites à 602px (échelle de la maquette). */
const ACTIVE_WIDTH = 808;
/** Tailles de la photo pour le navigateur (partagé avec le zoom galerie → défilement). */
export const SCROLL_IMAGE_SIZES =
  "(min-width: 840px) 808px, calc(100vw - 32px)";
/** Cadre de la photo active dans la maquette (808 × 730) : toutes les photos y sont recadrées. */
const FRAME_RATIO = 808 / 730;
const INACTIVE_SCALE = 602 / 808;
/** Bandes floues : du bord de l'écran au bord de la photo centrée (mêmes limites de taille que
 *  les photos). --label : place du lieu écrit sous la photo sur petit écran. */
const BLUR_HEIGHT = `calc(50svh - min(${ACTIVE_WIDTH / FRAME_RATIO / 2}px, 35svh, (100vw - 32px) / ${2 * FRAME_RATIO}) - var(--label))`;
/** La photo qu'on quitte se referme (ease in), puis la nouvelle s'ouvre (expo.out). */
const CLOSE = { duration: 0.6, ease: "power3.in" };
const OPEN = { duration: 1.3, ease: "expo.out", delay: 0.3 };
/** Défilement guidé : un geste = une photo, quelle que soit la vitesse du scroll. */
const SLIDE = { duration: 0.9, ease: "power3.inOut" };
/**
 * Façon de défiler :
 * - "guided" : un geste = une photo (voir wheel-gesture.ts) ;
 * - "smooth" : libre mais amorti (plus lent et lissé), et la photo la plus proche se recentre
 *   doucement quand on s'arrête ;
 * - "free" : scroll natif du navigateur.
 * Dans tous les cas, la photo au centre de l'écran devient la photo active.
 */
const SCROLL_MODE: "guided" | "smooth" | "free" = "guided";
/**
 * Écrans tactiles (téléphone, tablette) : scroll natif et libre, sans guidage. La taille des
 * photos suit le scroll image par image (pas d'animation qui court après le doigt) : pleine
 * taille au centre de l'écran, réduites à TOUCH_SCALE en s'en éloignant.
 */
const isTouch = () => window.matchMedia("(pointer: coarse)").matches;
const TOUCH_SCALE = 0.84;
/** Mode "smooth" : vitesse de la molette / du trackpad (1 = natif). */
const SMOOTH_SPEED = 0.55;
/** Mode "smooth" : lissage (0 → 1) ; plus c'est bas, plus le défilement glisse. */
const SMOOTH_LERP = 0.09;
/** Mode "smooth" : temps d'arrêt (ms) avant de recentrer la photo la plus proche. */
const SNAP_DELAY = 220;
/** Mode "smooth" : distance (px) à partir de laquelle on passe à la photo suivante dans le
 *  sens du geste, même si on n'a pas dépassé la moitié du chemin. */
const SNAP_INTENT = 80;

/**
 * Mode défilement : les photos défilent verticalement, une par geste ; celle au centre de
 * l'écran est mise en avant (pleine taille), son lieu s'allume dans la liste à gauche et sa
 * légende s'affiche à droite.
 */
export default function VoyagesScroll({
  initialIndex,
  onActiveChange,
  onReady,
}: {
  /** Photo sur laquelle arriver (celle qu'on regardait en galerie). */
  initialIndex: number;
  /** Prévient le parent de la photo active (pour centrer la galerie sur elle). */
  onActiveChange: (index: number) => void;
  /** Appelé une fois en place, avec le cadre de la photo d'arrivée. */
  onReady: (box: HTMLElement) => void;
}) {
  const t = useT();
  const voyages = useVoyages();
  const [active, setActive] = useState(initialIndex);
  const [scrolled, setScrolled] = useState(false);
  const frames = useRef<(HTMLDivElement | null)[]>([]);
  const caption = useRef<HTMLParagraphElement>(null);
  const activeRef = useRef(initialIndex);
  /** Vrai pendant un défilement guidé : on ignore les autres gestes et le calcul au scroll. */
  const sliding = useRef(false);
  const list = useRef<HTMLElement>(null);
  /**
   * Position (haut et hauteur, hors échelle) de chaque photo dans la page, mesurée une fois
   * puis à chaque changement de taille. Au scroll, on calcule tout à partir de ces valeurs :
   * relire la page à chaque image, juste après avoir changé la taille des photos, forcerait
   * le navigateur à tout recalculer, et c'est ce qui fait saccader.
   */
  const geo = useRef<{ top: number; height: number }[]>([]);
  const measure = useCallback(() => {
    geo.current = frames.current.map((el) =>
      el
        ? { top: el.offsetTop, height: el.offsetHeight }
        : { top: 0, height: 0 },
    );
  }, []);
  /**
   * Ligne de mise au point, en px depuis le haut de l'écran : le centre de l'écran. Au doigt,
   * il n'y a pas de grande marge sous la dernière photo : sur la fin de la page, la ligne
   * descend jusqu'au centre de la dernière photo, pour qu'elle aussi passe en grand.
   */
  const focusLine = useCallback(() => {
    const mid = window.innerHeight / 2;
    const last = geo.current[geo.current.length - 1];
    if (!isTouch() || !last) return mid;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const lastAtEnd = last.top + last.height / 2 - max;
    if (lastAtEnd <= mid) return mid;
    const p = gsap.utils.clamp(0, 1, 1 - (max - window.scrollY) / mid);
    return mid + (lastAtEnd - mid) * p;
  }, []);

  // --- Image active : celle dont le centre est le plus proche du centre de l'écran.
  useEffect(() => {
    let raf = 0;
    measure();
    const update = () => {
      raf = 0;
      if (sliding.current) return;
      const mid = focusLine() + window.scrollY;
      let best = 0;
      let bestDist = Infinity;
      geo.current.forEach((g, i) => {
        const d = Math.abs(g.top + g.height / 2 - mid);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      activeRef.current = best;
      setActive(best);
      if (window.scrollY > 40) setScrolled(true);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    // On arrive sur la photo demandée, centrée (la première reste en haut de page).
    const first = frames.current[initialIndex];
    window.scrollTo(
      0,
      first && initialIndex > 0
        ? Math.max(
            0,
            first.offsetTop + first.offsetHeight / 2 - window.innerHeight / 2,
          )
        : 0,
    );
    update();
    // Nouvelle mesure quand la colonne change de taille (rotation, police chargée…).
    const resized = new ResizeObserver(() => {
      measure();
      onScroll();
    });
    if (list.current) resized.observe(list.current);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      resized.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
    // Une seule fois, à l'arrivée (initialIndex ne sert qu'au placement de départ).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Fermeture / ouverture : la photo qu'on quitte se referme d'abord, en accélérant,
  //     puis la nouvelle s'ouvre, ses bords s'agrandissent et ralentissent en douceur.
  const shown = useRef<number | null>(null);
  useEffect(() => {
    const els = frames.current;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // Au doigt, la taille suit le scroll (effet suivant).
    if (isTouch()) return;
    // Premier affichage : on place les photos sans animation.
    if (shown.current === null || reduce) {
      els.forEach((el, i) => {
        if (el) gsap.set(el, { scale: i === active ? 1 : INACTIVE_SCALE });
      });
      shown.current = active;
      return;
    }
    els.forEach((el, i) => {
      if (!el) return;
      if (i === active) {
        gsap.to(el, { ...OPEN, scale: 1, overwrite: true });
      } else if (gsap.getProperty(el, "scale") !== INACTIVE_SCALE) {
        gsap.to(el, { ...CLOSE, scale: INACTIVE_SCALE, overwrite: true });
      }
    });
    shown.current = active;
  }, [active]);

  // --- Au doigt : chaque photo grandit en approchant du centre de l'écran et rapetisse en
  //     s'en éloignant. C'est une animation CSS liée au scroll (globals.css) : le navigateur
  //     la calcule en même temps qu'il fait défiler, les bords suivent le doigt sans trembler.
  //     Ici, le secours pour les navigateurs qui ne la connaissent pas : le même calcul en
  //     JavaScript, à chaque image (il a toujours une image de retard sur le scroll).
  useEffect(() => {
    if (!isTouch() || CSS.supports("animation-timeline: view()")) return;
    let raf = 0;
    /** Dernière échelle posée sur chaque photo : on ne réécrit que ce qui change. */
    const applied: number[] = [];
    const update = () => {
      raf = 0;
      if (!geo.current.length) measure();
      const mid = focusLine();
      const y = window.scrollY;
      geo.current.forEach((g, i) => {
        const el =
          frames.current[i]?.querySelector<HTMLElement>("[data-focus]");
        if (!el) return;
        const center = g.top + g.height / 2 - y;
        // 1 au centre, 0 à une hauteur de photo du centre et au-delà, avec une courbe douce.
        const t = Math.max(0, 1 - Math.abs(center - mid) / g.height);
        const eased = t * t * (3 - 2 * t);
        const scale =
          Math.round((TOUCH_SCALE + (1 - TOUCH_SCALE) * eased) * 1000) / 1000;
        if (applied[i] === scale) return;
        applied[i] = scale;
        el.style.transform = `scale(${scale})`;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    const resized = new ResizeObserver(onScroll);
    if (list.current) resized.observe(list.current);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      resized.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [measure, focusLine]);

  // --- Parent : photo active, et position de la photo d'arrivée une fois en place.
  useEffect(() => {
    onActiveChange(active);
  }, [active, onActiveChange]);
  useEffect(() => {
    const el = frames.current[initialIndex];
    // Le cadre de la photo (sans la légende mobile en dessous).
    const box = el?.querySelector("[data-photo]");
    if (box instanceof HTMLElement) onReady(box);
    // Une seule fois, à l'arrivée.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Légende : la nouvelle apparaît en fondu avec une légère montée (même entrée que la page).
  useEffect(() => {
    if (
      !caption.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    gsap.fromTo(
      caption.current,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", overwrite: true },
    );
  }, [active]);

  // --- Défilement guidé : chaque geste (molette, trackpad, glissé au doigt, flèches) amène
  //     la photo suivante ou précédente au centre, avec une animation qu'on maîtrise.
  /** Geste reçu pendant un défilement (1 / -1), joué dès que la photo est arrivée. */
  const pending = useRef(0);
  const goToRef = useRef<(i: number) => void>(() => {});
  const goTo = useCallback((target: number) => {
    const i = gsap.utils.clamp(0, voyageData.length - 1, target);
    const el = frames.current[i];
    if (!el) return;
    sliding.current = true;
    activeRef.current = i;
    setActive(i);
    setScrolled(true);
    // offsetTop/offsetHeight ignorent l'échelle en cours : on vise le centre réel de la photo.
    const y = Math.max(
      0,
      el.offsetTop + el.offsetHeight / 2 - window.innerHeight / 2,
    );
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    gsap.to(window, {
      ...SLIDE,
      duration: reduce ? 0 : SLIDE.duration,
      scrollTo: { y, autoKill: false },
      overwrite: true,
      // Le verrou tombe dès que la photo est arrivée (ou si l'animation est interrompue) :
      // l'inertie du trackpad, elle, est filtrée à la source (voir onWheel).
      onComplete: () => {
        sliding.current = false;
        // Un geste fait pendant le défilement n'est pas perdu : on l'enchaîne.
        const next = pending.current;
        pending.current = 0;
        if (next) goToRef.current(activeRef.current + next);
      },
      onInterrupt: () => {
        sliding.current = false;
      },
    });
  }, []);

  // --- Scroll amorti (SCROLL_MODE "smooth") : la molette et le trackpad déplacent une
  //     position visée, que la page rattrape en douceur ; à l'arrêt, la photo la plus proche
  //     du centre se recentre. Le doigt (mobile), le clavier et la barre de défilement gardent
  //     le scroll natif, avec le même recentrage à l'arrêt.
  useEffect(() => {
    if (SCROLL_MODE !== "smooth") return;
    gsap.registerPlugin(ScrollToPlugin);
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const maxY = () =>
      document.documentElement.scrollHeight - window.innerHeight;
    let target = window.scrollY;
    let current = window.scrollY;
    let snapTimer = 0;
    /** Position de la photo sur laquelle on s'est posé en dernier (départ du geste). */
    let anchor = window.scrollY;

    // Positions de scroll qui centrent chaque photo.
    const centers = () =>
      frames.current
        .filter((el): el is HTMLDivElement => !!el)
        .map((el) =>
          Math.min(
            maxY(),
            Math.max(
              0,
              el.offsetTop + el.offsetHeight / 2 - window.innerHeight / 2,
            ),
          ),
        );
    // Où se poser : la photo la plus proche ; mais si on a bougé d'au moins SNAP_INTENT px
    // et qu'on reviendrait sur la photo de départ, on va à la suivante dans le sens du geste.
    const snapPoint = (y: number) => {
      const cs = centers();
      let best = cs[0] ?? y;
      cs.forEach((c) => {
        if (Math.abs(c - y) < Math.abs(best - y)) best = c;
      });
      const moved = y - anchor;
      if (Math.abs(best - anchor) < 1 && Math.abs(moved) > SNAP_INTENT) {
        const next =
          moved > 0
            ? cs.find((c) => c > anchor + 1)
            : [...cs].reverse().find((c) => c < anchor - 1);
        if (next !== undefined) best = next;
      }
      return best;
    };
    const scheduleSnap = () => {
      window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(() => {
        if (sliding.current) return;
        target = snapPoint(target);
        anchor = target;
      }, SNAP_DELAY);
    };

    const tick = () => {
      if (sliding.current) return;
      const diff = target - current;
      if (Math.abs(diff) < 0.5) return;
      const k = reduce
        ? 1
        : 1 - Math.pow(1 - SMOOTH_LERP, gsap.ticker.deltaRatio());
      current += diff * k;
      window.scrollTo(0, current);
    };
    gsap.ticker.add(tick);

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // zoom au pincement : on laisse faire le navigateur
      e.preventDefault();
      if (sliding.current) return;
      // Molette « par ligne » (rare) : on convertit en pixels.
      const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      target = gsap.utils.clamp(0, maxY(), target + delta * SMOOTH_SPEED);
      scheduleSnap();
      setScrolled(true);
    };
    // Scroll qui ne vient pas de nous (doigt, clavier, barre de défilement, liste des lieux) :
    // on se resynchronise dessus, puis on recentre à l'arrêt.
    const onScroll = () => {
      if (Math.abs(window.scrollY - current) < 2) return;
      target = current = window.scrollY;
      if (sliding.current)
        anchor = window.scrollY; // liste des lieux : on se pose là où elle mène
      else scheduleSnap();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      gsap.ticker.remove(tick);
      window.clearTimeout(snapTimer);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    gsap.registerPlugin(Observer, ScrollToPlugin);
    goToRef.current = goTo;
    if (SCROLL_MODE !== "guided") return; // voir l'effet « scroll amorti » plus bas
    // Écrans tactiles : scroll natif et libre, la photo active suit le centre de l'écran. Pas
    // de recentrage au redimensionnement non plus : la barre d'adresse qui se replie en
    // scrollant déclenche des « resize », qui feraient sauter la page.
    if (isTouch()) return;
    // Un geste reçu pendant le défilement est gardé pour après, sauf s'il arrive dans les
    // 350 ms qui suivent le précédent : c'est alors le même geste, découpé en deux (un geste
    // lent avec une micro-pause), et l'enchaîner ferait défiler une photo « toute seule ».
    let lastStepAt = -Infinity;
    const step = (dir: 1 | -1) => {
      const now = performance.now();
      if (!sliding.current) {
        lastStepAt = now;
        goTo(activeRef.current + dir);
      } else if (now - lastStepAt > 350) {
        lastStepAt = now;
        pending.current = dir;
      }
    };

    // Molette et trackpad : un geste = une photo (voir wheel-gesture.ts). Hors défilement, un
    // geste compte tout de suite ; pendant un défilement, on ne garde pour après qu'un geste
    // franc : un reste d'inertie mal lu ne relance plus de photo tout seul à l'arrivée.
    let handled = -1;
    const gesture = createWheelGesture((dir, { id, strong }) => {
      if (id === handled) return;
      if (!sliding.current || strong) {
        handled = id;
        step(dir);
      }
    });
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // zoom au pincement : on laisse faire le navigateur
      e.preventDefault();
      gesture(e.deltaY, performance.now());
    };
    window.addEventListener("wheel", onWheel, { passive: false });

    // Écran tactile sur un ordinateur : un glissé = une photo, décidée quand le doigt se lève (vers le haut →
    // la suivante, vers le bas → la précédente). Pendant que le doigt est posé, les navigateurs
    // mobiles bloquent le défilement : lancé plus tôt, il resterait figé.
    const observer = Observer.create({
      target: window,
      type: "touch",
      preventDefault: true,
      onRelease: (self) => {
        const dy = (self.y ?? 0) - (self.startY ?? 0);
        if (Math.abs(dy) > 24) step(dy < 0 ? 1 : -1);
      },
    });
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowDown", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        step(1);
      } else if (["ArrowUp", "PageUp"].includes(e.key)) {
        e.preventDefault();
        step(-1);
      }
    };
    // Redimensionnement : la photo active reste centrée.
    const onResize = () => {
      const el = frames.current[activeRef.current];
      if (!el || sliding.current) return;
      const y = Math.max(
        0,
        el.offsetTop + el.offsetHeight / 2 - window.innerHeight / 2,
      );
      window.scrollTo(0, y);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      observer.kill();
      window.removeEventListener("wheel", onWheel);
      gsap.killTweensOf(window);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [goTo]);

  const current = voyages[active];

  return (
    <div
      className="relative min-h-dvh [--label:36px] lg:[--label:0px]"
      data-voyages-mode
    >
      {/* Photos voisines floutées. Rien au-dessus de la première ni en dessous de la dernière :
          elles ne sont pas toujours centrées, la bande mordrait dessus. */}
      <FocusBlur side="top" visible={active > 0} height={BLUR_HEIGHT} />
      <FocusBlur
        side="bottom"
        visible={active < voyages.length - 1}
        height={BLUR_HEIGHT}
      />

      {/* Liste des lieux (grands écrans) : le lieu de l'image active est allumé */}
      <nav
        aria-label={t.places}
        className="fixed left-10 top-1/2 z-10 hidden -translate-y-1/2 lg:block"
      >
        <ul className="flex flex-col gap-2">
          {voyages.map((v, i) => (
            <li key={v.image.src}>
              <button
                type="button"
                onClick={() => goTo(i)}
                data-click-sound
                aria-current={i === active ? "true" : undefined}
                className={`cursor-pointer text-left transition-opacity duration-500 ease-[var(--ease-power2-out)] hover:opacity-100 ${
                  i === active ? "opacity-100" : "opacity-20"
                }`}
              >
                <PlaceLabel v={v} />
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Légende de l'image active (grands écrans) */}
      <p
        ref={caption}
        className="fixed left-[calc(83.33%-10px)] top-1/2 z-10 hidden w-[min(220px,calc(16.67vw-30px))] -translate-y-1/2 text-pretty lg:block"
      >
        <span className="text-foreground">{current.caption[0]}</span>
        <br />
        <span className="text-muted">{current.caption[1]}</span>
      </p>

      {/* Invitation à scroller, disparaît au premier défilement */}
      <p
        className={`font-hand fixed bottom-10 right-10 z-10 hidden text-foreground transition-opacity duration-500 lg:block ${
          scrolled ? "opacity-0" : "opacity-100"
        }`}
      >
        {t.scrollHint}
      </p>

      {/* Photos : centrées, l'active en pleine taille, les autres réduites */}
      {/* Haut : la première photo juste sous l'en-tête (96px), sans grand vide à l'arrivée.
          Bas : une demi-hauteur d'écran, pour que la dernière image puisse arriver au centre ;
          au doigt, juste de quoi passer au-dessus du sélecteur de mode (voir focusLine). */}
      <main
        ref={list}
        className="flex flex-col items-center px-4 pb-[50svh] pointer-coarse:pb-24 pt-24"
      >
        {voyages.map((v, i) => (
          <div
            key={v.image.src}
            ref={(el) => {
              frames.current[i] = el;
            }}
            // Rapproche les images pour compenser l'espace laissé par la réduction (~56px entre
            // deux) ; au doigt, les photos sont moins réduites, un petit espace en plus.
            // Au doigt, le cadre ne bouge pas : c'est son contenu [data-focus] qui grandit (voir
            // globals.css), le cadre sert de repère au scroll.
            data-focus-frame
            className="-my-[1.5svh] w-full origin-center will-change-transform pointer-coarse:my-1 pointer-coarse:transform-none! pointer-coarse:will-change-auto"
            style={{
              // 808px de large comme dans la maquette, mais jamais plus de 70 % de la hauteur
              // d'écran : les photos du dessus et du dessous restent toujours visibles.
              maxWidth: `min(${ACTIVE_WIDTH}px, calc(70svh * ${FRAME_RATIO}))`,
              // État de départ rendu côté serveur (évite un flash avant GSAP) ; ensuite GSAP gère l'échelle.
              // (au doigt, l'effet de taille au scroll la remplace dès l'arrivée).
              transform:
                i === initialIndex ? undefined : `scale(${INACTIVE_SCALE})`,
            }}
          >
            <div data-focus>
              {/* Cadre 808 × 730 de la maquette, la photo recadrée dedans (la galerie la montre en entier).
                Même bordure 0.5px que les vignettes projets, et une ombre douce à peine visible. */}
              <div
                data-photo
                className="relative w-full overflow-hidden rounded-[4px] shadow-[0_0_0_0.5px_rgba(110,111,111,0.25),0_1px_2px_rgba(41,41,41,0.06),0_12px_32px_-12px_rgba(41,41,41,0.12)]"
                style={{ aspectRatio: FRAME_RATIO }}
              >
                <Image
                  src={v.image.src}
                  alt={v.image.alt}
                  fill
                  sizes={SCROLL_IMAGE_SIZES}
                  priority={i === initialIndex}
                  className="object-cover"
                />
              </div>
              {/* Lieu sous l'image (petits écrans, où la liste et la légende sont masquées) */}
              <p className="mt-2 lg:hidden">
                <PlaceLabel v={v} />
              </p>
            </div>
          </div>
        ))}
      </main>
    </div>
  );
}

/** « Lieu, précision. » : le lieu en noir, la précision en gris (ou « Lieu. » seul). */
function PlaceLabel({ v }: { v: Voyage }) {
  return v.detail ? (
    <>
      <span className="text-foreground">{v.place},</span>{" "}
      <span className="text-muted">{v.detail}</span>
      <span className="text-foreground">.</span>
    </>
  ) : (
    <span className="text-foreground">{v.place}.</span>
  );
}
