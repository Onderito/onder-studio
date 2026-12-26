/*
 * Sons de l'entrée (Web Audio, comme le clic du site). Les fichiers sont téléchargés dès l'arrivée,
 * puis décodés au clic : le navigateur n'autorise le son qu'à partir d'un geste.
 */
const FILES = {
  entree: ["entree"], // le clic sur « Entrer avec le son »
  tic: ["tic1", "tic2", "tic3", "tic4"], // une frappe, prise au hasard parmi les quatre
  range: ["range"], // la photo se range
};
type Name = keyof typeof FILES;
const NAMES = Object.keys(FILES) as Name[];

/** Volume général de l'entrée. */
const VOLUME = 0.6;
/** Un son pas encore prêt est joué quand même s'il arrive avec moins de ce retard (secondes), sinon oublié. */
const LATE = 0.15;

export type EntrySound = {
  /** `soft` : coupe les aigus au-dessus de cette fréquence (Hz). */
  play: (name: Name, options?: { volume?: number; rate?: number; pan?: number; soft?: number }) => void;
  /** À appeler dans le clic. */
  start: () => void;
  stop: () => void;
};

export function createEntrySound(): EntrySound {
  const load = (file: string) =>
    fetch(`/audio/entree/${file}.wav`)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .catch(() => null); // sans réseau : l'entrée se joue en silence
  const files = Object.fromEntries(NAMES.map((n) => [n, FILES[n].map(load)])) as Record<Name, ReturnType<typeof load>[]>;

  let ctx: AudioContext | null = null;
  let out: GainNode | null = null;
  let buffers: Partial<Record<Name, Promise<AudioBuffer | null>[]>> = {};

  return {
    start() {
      if (ctx) return;
      const audio = new AudioContext();
      ctx = audio;
      out = audio.createGain();
      out.gain.value = VOLUME;
      // Limiteur : les frappes serrées de la phrase s'additionnent, il évite la saturation.
      out.connect(audio.createDynamicsCompressor()).connect(audio.destination);
      void audio.resume();
      const decode = async (file: ReturnType<typeof load>) => {
        const data = await file;
        // slice : decodeAudioData vide le fichier qu'on lui donne, on garde l'original.
        return data ? audio.decodeAudioData(data.slice(0)).catch(() => null) : null;
      };
      buffers = Object.fromEntries(NAMES.map((n) => [n, files[n].map(decode)]));
    },

    play(name, { volume = 1, rate = 1, pan = 0, soft } = {}) {
      const audio = ctx;
      const output = out;
      const choices = buffers[name];
      if (!audio || !output || !choices) return; // entré sans le son
      const asked = performance.now();
      void choices[Math.floor(Math.random() * choices.length)].then((buffer) => {
        if (!buffer || audio.state === "closed" || (performance.now() - asked) / 1000 > LATE) return;
        const source = audio.createBufferSource();
        source.buffer = buffer;
        source.playbackRate.value = rate;
        const gain = audio.createGain();
        gain.gain.value = volume;
        const panner = audio.createStereoPanner();
        panner.pan.value = pan;
        gain.connect(panner).connect(output);
        if (soft) source.connect(new BiquadFilterNode(audio, { type: "lowpass", frequency: soft })).connect(gain);
        else source.connect(gain);
        source.start();
      });
    },

    /** Coupe tout, en douceur (fin de l'entrée ou passage direct à la page). */
    stop() {
      const audio = ctx;
      ctx = null;
      if (!audio) return;
      out?.gain.setTargetAtTime(0, audio.currentTime + 0.3, 0.05);
      setTimeout(() => void audio.close(), 700);
    },
  };
}
