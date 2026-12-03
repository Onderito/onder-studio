"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import VoyagesGallery, { type GalleryApi } from "./VoyagesGallery";
import VoyagesGrid from "./VoyagesGrid";
import VoyagesScroll from "./VoyagesScroll";
import Image from "next/image";
import { soundtrack, voyages } from "../content/voyages";
import { SCROLL_IMAGE_SIZES } from "./VoyagesScroll";
import { FilePlayer, type TrackPlayer } from "./audio-players";
import LangToggle from "./LangToggle";
import { useHref, useT } from "./LangProvider";
import SoundToggle from "./SoundToggle";
import { useSoundOn } from "./sound";

const VOLUME = 0.8;
const FADE = 1.5; // fondu d'entrée et de sortie de la musique, en secondes

type Mode = "defilement" | "galerie";
/** Téléphone : la galerie devient une grille libre sur deux colonnes (voir VoyagesGrid). */
const PHONE = "(max-width: 767px)";
const subscribePhone = (cb: () => void) => {
  const mq = window.matchMedia(PHONE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const MODES: { id: Mode; label: "modeScroll" | "modeGallery" }[] = [
  { id: "defilement", label: "modeScroll" },
  { id: "galerie", label: "modeGallery" },
];

/**
 * Section « Je prends place » : mes voyages, en deux modes.
 * - Défilement : les photos une par une, guidées au scroll.
 * - Galerie : toutes les photos sur une toile qu'on explore en la faisant glisser ; sur
 *   téléphone, une grille libre sur deux colonnes qu'on parcourt au scroll.
 * L'en-tête (fermer, son) et le sélecteur de mode restent fixes au-dessus des deux,
 * et la bande-son continue d'un mode à l'autre.
 */
export default function Voyages() {
  const router = useRouter();
  const t = useT();
  const href = useHref();
  const home = href("/");
  const [mode, setMode] = useState<Mode>("defilement");
  const phone = useSyncExternalStore(
    subscribePhone,
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
  // Réglage son global (mémorisé, partagé avec le reste du site).
  const soundOn = useSoundOn();
  const player = useRef<TrackPlayer | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const switching = useRef(false);
  /** Photo regardée en ce moment : chaque mode s'ouvre sur elle. */
  const current = useRef(0);
  const [startIndex, setStartIndex] = useState(0);
  const gallery = useRef<GalleryApi | null>(null);
  /** Galerie → défilement : copie de la photo choisie, qui grandit jusqu'à sa place. */
  const [morph, setMorph] = useState<{ index: number; rect: DOMRect; src: string } | null>(null);
  const morphEl = useRef<HTMLDivElement>(null);

  // --- Bande-son : un seul morceau en boucle. Il monte en fondu à l'arrivée, et descend
  //     puis se met en pause quand on coupe le son.
  useEffect(() => {
    const p = new FilePlayer(soundtrack);
    player.current = p;
    return () => {
      gsap.killTweensOf(p);
      p.destroy();
    };
  }, []);

  useEffect(() => {
    const p = player.current;
    if (!p) return;
    gsap.killTweensOf(p);
    const fade = {
      duration: FADE,
      ease: "power1.inOut",
      onUpdate: () => p.applyLevel(),
    };
    if (soundOn) {
      p.play();
      gsap.to(p, { ...fade, level: VOLUME });
    } else {
      gsap.to(p, { ...fade, level: 0, onComplete: () => p.pause() });
    }
  }, [soundOn]);

  // --- Échap : retour à l'accueil.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.push(home);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, home]);

  // --- Changement de mode.
  //     Défilement → galerie : le défilement s'efface, puis la galerie fait son entrée
  //     (dézoom), centrée sur la photo qu'on regardait.
  //     Galerie → défilement : la photo la plus proche du centre reste, les autres
  //     s'effacent, puis elle grandit jusqu'à sa place dans le défilement, qui reprend sur elle.
  //     `photo` : la photo à ouvrir (clic en galerie) ; sinon, la plus proche du centre.
  /** Numéro de la bascule en cours : une sécurité ou une fin qui arrive en retard, d'une
   *  bascule déjà terminée, ne doit jamais toucher à la suivante. */
  const switchId = useRef(0);
  const safety = useRef(0);
  useEffect(() => () => window.clearTimeout(safety.current), []);

  /** Fin d'une bascule (seulement si c'est bien la bascule en cours). */
  const endSwitch = useCallback((id: number) => {
    if (id !== switchId.current || !switching.current) return false;
    switching.current = false;
    window.clearTimeout(safety.current);
    return true;
  }, []);
  /** Retour à un état propre : page visible, aucune copie, aucune photo cachée. */
  const recover = useCallback(() => {
    setMorph(null);
    gsap.killTweensOf(stage.current);
    gsap.set(stage.current, { opacity: 1 });
    const hidden = stage.current?.querySelectorAll("[data-morph-target]");
    if (hidden?.length) gsap.set(hidden, { autoAlpha: 1, clearProps: "visibility" });
  }, []);

  const switchTo = (next: Mode, photo?: number) => {
    if (next === mode || switching.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const focus = next === "defilement" && !reduce ? gallery.current?.focus(photo) : null;
    if (photo !== undefined) current.current = photo;
    const id = ++switchId.current;
    switching.current = true;
    if (focus) setMorph(focus);
    // Sécurité : si la transition est interrompue (onglet caché, image qui ne charge pas…),
    // on rend la main au bout de 4 s, page visible, plutôt que de laisser tout bloqué.
    window.clearTimeout(safety.current);
    safety.current = window.setTimeout(() => {
      if (endSwitch(id)) recover();
    }, 4000);
    gsap.to(stage.current, {
      opacity: 0,
      duration: reduce ? 0 : 0.25,
      ease: "power2.in",
      overwrite: true,
      onComplete: () => {
        if (id !== switchId.current) return;
        if (focus) current.current = focus.index;
        window.scrollTo(0, 0);
        setStartIndex(current.current);
        setMode(next);
      },
    });
  };
  useEffect(() => {
    // Le défilement révèle lui-même la page quand la photo a fini de grandir (voir onReady).
    if (morph) return;
    if (endSwitch(switchId.current))
      gsap.to(stage.current, { opacity: 1, duration: 0.3, ease: "power2.out", overwrite: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const onActiveChange = useCallback((i: number) => {
    current.current = i;
  }, []);
  const onScrollReady = useCallback((box: HTMLElement) => {
    const id = switchId.current;
    const el = morphEl.current;
    const from = el?.getBoundingClientRect();
    // Pas de copie à faire grandir (ou déjà lancée : en dev, React monte deux fois) :
    // le défilement apparaît simplement.
    if (!el || !from || el.dataset.running) {
      if (!el && endSwitch(id))
        gsap.to(stage.current, { opacity: 1, duration: 0.3, ease: "power2.out", overwrite: true });
      return;
    }
    el.dataset.running = "1";
    box.dataset.morphTarget = "";
    const rect = box.getBoundingClientRect();
    const image = box.querySelector("img");
    // La vraie photo reste cachée pendant le zoom : sinon on la voit déjà à sa place, derrière
    // la copie qui grandit, et la copie semble repasser par-dessus la même image.
    gsap.set(box, { autoAlpha: 0 });
    // La copie grandit de sa place en galerie jusqu'au cadre du défilement, en se recadrant
    // au passage (l'image reste en « cover » dans un cadre qui change de proportions).
    gsap
      .timeline({
        onComplete: () => {
          // On ne retire la copie qu'une fois la vraie photo chargée et décodée : sinon on
          // verrait un instant le cadre vide (le flash). Les deux sont identiques, pixel près.
          const done = () => {
            gsap.set(box, { autoAlpha: 1, clearProps: "visibility" });
            delete box.dataset.morphTarget;
            if (endSwitch(id)) setMorph(null);
          };
          if (image && !image.complete) image.addEventListener("load", done, { once: true });
          else if (image) image.decode().then(done, done);
          else done();
        },
      })
      .fromTo(
        el,
        { left: from.left, top: from.top, width: from.width, height: from.height },
        // Départ franc puis longue arrivée en douceur : la photo « s'ouvre » vers nous.
        {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
          duration: 0.8,
          ease: "power4.out",
        },
      )
      // Le défilement (photos voisines, lieux, légende) apparaît pendant le zoom, pas après.
      .to(stage.current, { opacity: 1, duration: 0.5, ease: "power2.out", overwrite: true }, 0.15);
  }, [endSwitch]);

  return (
    <div className="relative min-h-dvh">
      {/* En-tête : fermeture à gauche, son à droite. En galerie, un fondu du fond
          passe derrière pour que les boutons restent lisibles sur les photos. */}
      <div
        aria-hidden
        className={`pointer-events-none fixed inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-background via-background/70 to-transparent transition-opacity duration-500 ${
          // Sur mobile, les photos passent sous l'en-tête aussi en défilement : le fondu reste.
          mode === "galerie" ? "opacity-100" : "opacity-100 md:opacity-0"
        }`}
      />
      {/* Pas de logo ici : « Fermer » prend sa place à gauche, le son et la langue à droite. */}
      <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between px-4 pt-[13px] md:px-10">
        {/* Fond plein (le gris clair du bouton posé sur le fond de page), pas transparent :
            sur mobile, les photos passent dessous. */}
        <Link
          href={home}
          data-click-sound
          className="flex h-9 w-20 items-center justify-center rounded-[4px] border-[0.3px] border-[#d9d9d9] bg-[#f0f0ee] text-foreground transition-colors duration-300 ease-[var(--ease-power2-out)] hover:bg-[#e9e9e8]"
        >
          {t.close}
        </Link>
        <div className="flex items-center gap-2">
          {/* Pas de choix de langue sur mobile : la place manque à côté du son. */}
          <div className="mr-2 hidden md:block">
            <LangToggle />
          </div>
          {/* Le texte du bouton s'aligne sur le bord de la page, comme « Fermer » en face. */}
          <SoundToggle className="-mr-[10px]" />
        </div>
      </header>

      <div ref={stage}>
        {mode === "defilement" ? (
          <VoyagesScroll
            initialIndex={startIndex}
            onActiveChange={onActiveChange}
            onReady={onScrollReady}
          />
        ) : phone ? (
          <VoyagesGrid
            focusIndex={startIndex}
            apiRef={gallery}
            onOpen={(i) => switchTo("defilement", i)}
          />
        ) : (
          <VoyagesGallery
            focusIndex={startIndex}
            apiRef={gallery}
            onOpen={(i) => switchTo("defilement", i)}
          />
        )}
      </div>

      {/* Galerie → défilement : la photo choisie, au-dessus de tout, pendant qu'elle grandit */}
      {morph && (
        <div
          ref={morphEl}
          aria-hidden
          className="pointer-events-none fixed z-[15] overflow-hidden rounded-[4px] shadow-[0_0_0_0.5px_rgba(110,111,111,0.25),0_1px_2px_rgba(41,41,41,0.06),0_12px_32px_-12px_rgba(41,41,41,0.12)]"
          style={{
            left: morph.rect.left,
            top: morph.rect.top,
            width: morph.rect.width,
            height: morph.rect.height,
          }}
        >
          {/* L'image déjà chargée par la galerie : elle s'affiche tout de suite, sans attente… */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={morph.src} alt="" className="absolute inset-0 size-full object-cover" />
          {/* …puis la version nette du défilement (même fichier, même taille : déjà en cache
              quand le défilement l'affiche) apparaît par-dessus dès qu'elle est chargée. */}
          <Image
            src={voyages[morph.index].image.src}
            alt=""
            fill
            sizes={SCROLL_IMAGE_SIZES}
            priority
            className="object-cover opacity-0 transition-opacity duration-200"
            onLoad={(e) => e.currentTarget.classList.remove("opacity-0")}
          />
        </div>
      )}

      {/* Sélecteur de mode, centré en bas : même style que « Fermer », la pastille blanche
          glisse sous le mode actif. */}
      <div className="fixed inset-x-0 bottom-6 z-20 flex justify-center md:bottom-10">
        <div
          role="radiogroup"
          aria-label={t.view}
          className="relative isolate grid grid-cols-2 rounded-[6px] border-[0.3px] border-[#d9d9d9] bg-background/80 p-[3px] backdrop-blur-md"
        >
          <span
            aria-hidden
            className={`absolute inset-y-[3px] left-[3px] -z-10 w-[calc(50%-3px)] rounded-[4px] bg-white shadow-[0_0_0_0.5px_rgba(110,111,111,0.25),0_1px_2px_rgba(41,41,41,0.06)] transition-transform duration-500 ease-[var(--ease-expo-out)] ${
              mode === "galerie" ? "translate-x-full" : "translate-x-0"
            }`}
          />
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              data-click-sound
              aria-checked={mode === m.id}
              onClick={() => switchTo(m.id)}
              className={`h-[30px] cursor-pointer px-4 transition-colors duration-300 ease-[var(--ease-power2-out)] ${
                mode === m.id ? "text-foreground" : "text-muted hover:text-foreground"
              }`}
            >
              {t[m.label]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
