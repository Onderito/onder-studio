"use client";

/*
 * Sons de l'interface.
 *
 * - Réglage global « son activé / coupé », partagé par tous les boutons son (useSoundOn).
 *   Mémorisé le temps de la visite seulement (sessionStorage) : chaque nouvelle visite
 *   repart avec le son activé.
 * - playClick() : le clic du site, joué avec la Web Audio API (aucune latence), une hauteur
 *   légèrement différente à chaque fois (±3 %) pour qu'on ne sente pas la répétition.
 */

import { useSyncExternalStore } from "react";

// Nouvelle clé : l'ancien réglage, gardé pour toujours (localStorage), ne compte plus.
const STORAGE_KEY = "onder-sound-visit";
const CLICK_SRC = "/audio/ui/click.wav";
/** Volume du clic : il doit se sentir plus que s'entendre. */
const CLICK_VOLUME = 0.35;

// --- Réglage global -------------------------------------------------------------------------

const listeners = new Set<() => void>();
let soundOn = true;
if (typeof window !== "undefined") {
  try {
    soundOn = sessionStorage.getItem(STORAGE_KEY) !== "off";
    localStorage.removeItem("onder-sound");
  } catch {
    // Stockage indisponible (navigation privée…) : son activé par défaut.
  }
}

export function isSoundOn() {
  return soundOn;
}

export function setSoundOn(on: boolean) {
  soundOn = on;
  try {
    sessionStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {}
  listeners.forEach((l) => l());
}

/** Le réglage son, pour un composant (se met à jour quand il change, partout). */
export function useSoundOn() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => soundOn,
    () => true, // rendu serveur : activé
  );
}

// --- Clic -----------------------------------------------------------------------------------

let ctx: AudioContext | null = null;
let buffer: AudioBuffer | null = null;
let loading: Promise<void> | null = null;

/** Charge et décode le son à l'avance (sans démarrer d'AudioContext, interdit avant un geste). */
function preload() {
  loading ??= fetch(CLICK_SRC)
    .then((r) => r.arrayBuffer())
    .then((data) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(data))
    .then((decoded) => {
      buffer = decoded;
    })
    .catch(() => {
      loading = null; // on réessaiera au prochain clic
    });
  return loading;
}
if (typeof window !== "undefined") {
  // Dès que la page est calme, pour que le premier clic sonne tout de suite.
  if ("requestIdleCallback" in window) requestIdleCallback(() => preload(), { timeout: 2000 });
  else setTimeout(preload, 500);
}

/** Joue le clic (si le son est activé). À appeler dans un geste : pointerdown, clic, touche. */
export function playClick() {
  if (!soundOn) return;
  // L'AudioContext naît dans le geste (sinon le navigateur le bloque).
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") ctx.resume();
  // Pas encore chargé (tout premier clic, très tôt) : on le joue dès qu'il est prêt.
  if (!buffer) {
    preload().then(() => buffer && play(ctx!, buffer));
    return;
  }
  play(ctx, buffer);
}

function play(ctx: AudioContext, buffer: AudioBuffer) {
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = 0.97 + Math.random() * 0.06;
  const gain = ctx.createGain();
  gain.gain.value = CLICK_VOLUME;
  source.connect(gain).connect(ctx.destination);
  source.start();
}

// --- Clic automatique sur les éléments [data-click-sound] -----------------------------------

let lastPointerType = "mouse";

/**
 * Joue le clic sur tout élément marqué `data-click-sound` (ou contenu dedans) :
 * - souris / stylet : à l'appui, pour coller au geste ;
 * - doigt : au « clic » (sinon le son partirait au moindre scroll qui commence sur un bouton) ;
 * - clavier (Entrée / Espace) : au clic déclenché par la touche.
 * À monter une fois, dans le layout.
 */
export function installClickSounds() {
  const target = (e: Event) =>
    (e.target as Element | null)?.closest?.("[data-click-sound]") ?? null;
  const onDown = (e: PointerEvent) => {
    lastPointerType = e.pointerType;
    if (e.pointerType !== "touch" && e.button === 0 && target(e)) playClick();
  };
  const onClick = (e: MouseEvent) => {
    if (!target(e)) return;
    if (e.detail === 0 || lastPointerType === "touch") playClick();
  };
  document.addEventListener("pointerdown", onDown, true);
  document.addEventListener("click", onClick, true);
  return () => {
    document.removeEventListener("pointerdown", onDown, true);
    document.removeEventListener("click", onClick, true);
  };
}
