"use client";

/*
 * Sons de l'interface.
 *
 * - Réglage global « son activé / coupé », partagé par tous les boutons son (useSoundOn).
 *   Mémorisé le temps de la visite seulement (sessionStorage) : chaque nouvelle visite
 *   repart avec le son activé.
 * - playClick() : le clic du site, joué avec la Web Audio API (aucune latence), une hauteur
 *   légèrement différente à chaque fois (±3 %) pour qu'on ne sente pas la répétition.
 * - playPaper() : le froissement de papier au survol de la photo de profil, à l'endroit ou à l'envers.
 */

import { useSyncExternalStore } from "react";

// Nouvelle clé : l'ancien réglage, gardé pour toujours (localStorage), ne compte plus.
const STORAGE_KEY = "onder-sound-visit";
/** Fichier et volume de chaque son : ils doivent se sentir plus que s'entendre. */
const SOUNDS = {
  click: { src: "/audio/ui/click.wav", volume: 0.35 },
  paper: { src: "/audio/ui/papier.wav", volume: 0.3 },
};
type Name = keyof typeof SOUNDS;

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

// --- Lecture --------------------------------------------------------------------------------

let ctx: AudioContext | null = null;
const buffers: Partial<Record<Name, AudioBuffer>> = {};
let paperBack: AudioBuffer | undefined; // le papier à l'envers
const loading: Partial<Record<Name, Promise<void>>> = {};

/** Le même son, à l'envers. */
function reversed(buffer: AudioBuffer) {
  const { length, numberOfChannels, sampleRate } = buffer;
  const back = new AudioBuffer({ length, numberOfChannels, sampleRate });
  for (let c = 0; c < numberOfChannels; c++) back.copyToChannel(buffer.getChannelData(c).slice().reverse(), c);
  return back;
}

/** Charge et décode un son à l'avance (sans démarrer d'AudioContext, interdit avant un geste). */
function preload(name: Name) {
  loading[name] ??= fetch(SOUNDS[name].src)
    .then((r) => r.arrayBuffer())
    .then((data) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(data))
    .then((decoded) => {
      buffers[name] = decoded;
      if (name === "paper") paperBack = reversed(decoded);
    })
    .catch(() => {
      delete loading[name]; // on réessaiera la prochaine fois
    });
  return loading[name];
}
/** Avec une vraie souris seulement : au doigt, il n'y a pas de survol. */
const canHover = () => window.matchMedia("(hover: hover)").matches;
if (typeof window !== "undefined") {
  // Dès que la page est calme, pour que le premier son parte tout de suite.
  const preloadAll = () => {
    void preload("click");
    if (canHover()) void preload("paper");
  };
  if ("requestIdleCallback" in window) requestIdleCallback(preloadAll, { timeout: 2000 });
  else setTimeout(preloadAll, 500);
}

/** Démarre l'AudioContext. À appeler dans un geste, sinon le navigateur le bloque. */
function unlock() {
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function play(ctx: AudioContext, name: Name, buffer = buffers[name]) {
  if (!buffer) return;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = 0.97 + Math.random() * 0.06;
  const gain = ctx.createGain();
  gain.gain.value = SOUNDS[name].volume;
  source.connect(gain).connect(ctx.destination);
  source.start();
}

/** Joue le clic (si le son est activé). À appeler dans un geste : pointerdown, clic, touche. */
export function playClick() {
  if (!soundOn) return;
  const audio = unlock();
  // Pas encore chargé (tout premier clic, très tôt) : on le joue dès qu'il est prêt.
  if (buffers.click) play(audio, "click");
  else void preload("click").then(() => play(audio, "click"));
}

/**
 * Joue le froissement de papier (si le son est activé). Un survol n'est pas un geste pour le navigateur :
 * il reste muet tant qu'on n'a pas cliqué une première fois dans la page. Rien n'est gardé pour plus tard.
 */
export function playPaper(reverse = false) {
  if (soundOn && ctx?.state === "running") play(ctx, "paper", reverse ? paperBack : buffers.paper);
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
    // Le premier clic, où qu'il soit (dont « Entrer avec le son »), autorise les sons de survol.
    if (canHover()) unlock();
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
