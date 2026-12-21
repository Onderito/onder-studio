import { gsap } from "./gsap";

// ─── Réglages du passage défilement ↔ galerie ───────────────────────
// Le mode qu'on quitte s'efface, puis le nouveau apparaît.
const STAGE_OUT = { duration: 0.25, ease: "power2.in" };
const STAGE_IN = { duration: 0.3, ease: "power2.out" };
// Galerie → défilement : la photo choisie grandit jusqu'à sa place.
const GROW = { duration: 0.8, ease: "power4.out" };
// Le reste de la page apparaît pendant ce zoom, pas après.
const STAGE_DURING_GROW = { duration: 0.5, ease: "power2.out", at: 0.15 };

// Musique : fondu d'entrée et de sortie, en secondes, et volume.
const MUSIC_FADE = 1.5;
const VOLUME = 0.8;
// ────────────────────────────────────────────────────────────────────

export function hideStage(stage: HTMLElement | null, { instant, onComplete }: { instant: boolean; onComplete: () => void }) {
  return gsap.to(stage, {
    opacity: 0,
    duration: instant ? 0 : STAGE_OUT.duration,
    ease: STAGE_OUT.ease,
    overwrite: true,
    onComplete,
  });
}

export function showStage(stage: HTMLElement | null) {
  return gsap.to(stage, { opacity: 1, ...STAGE_IN, overwrite: true });
}

/** Secours : page visible tout de suite, aucune photo cachée. */
export function resetStage(stage: HTMLElement | null) {
  gsap.killTweensOf(stage);
  gsap.set(stage, { opacity: 1 });
  const hidden = stage?.querySelectorAll("[data-morph-target]");
  if (hidden?.length) showPhoto(hidden);
}

export const hidePhoto = (photo: HTMLElement) => gsap.set(photo, { autoAlpha: 0 });
export const showPhoto = (photo: HTMLElement | NodeListOf<Element>) =>
  gsap.set(photo, { autoAlpha: 1, clearProps: "visibility" });

/**
 * La copie de la photo grandit de sa place en galerie jusqu'au cadre du défilement, en se
 * recadrant au passage (l'image reste en « cover » dans un cadre qui change de proportions).
 */
export function growPhoto(
  copy: HTMLElement,
  from: DOMRect,
  to: DOMRect,
  stage: HTMLElement | null,
  onComplete: () => void,
) {
  const { at, ...fade } = STAGE_DURING_GROW;
  return gsap
    .timeline({ onComplete })
    .fromTo(
      copy,
      { left: from.left, top: from.top, width: from.width, height: from.height },
      { left: to.left, top: to.top, width: to.width, height: to.height, ...GROW },
    )
    .to(stage, { opacity: 1, ...fade, overwrite: true }, at);
}

type Player = { level: number; play(): void; pause(): void; applyLevel(): void };

/** La musique monte en fondu, ou descend puis se met en pause. */
export function fadeMusic(player: Player, on: boolean) {
  gsap.killTweensOf(player);
  if (on) player.play();
  return gsap.to(player, {
    level: on ? VOLUME : 0,
    duration: MUSIC_FADE,
    ease: "power1.inOut",
    onUpdate: () => player.applyLevel(),
    onComplete: on ? undefined : () => player.pause(),
  });
}

export const stopMusicFade = (player: Player) => gsap.killTweensOf(player);
