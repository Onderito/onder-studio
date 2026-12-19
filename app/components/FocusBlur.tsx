// ─── Réglages du flou ───────────────────────────────────────────────
// Couches empilées, de la photo vers le bord de l'écran. `blur` : force en px ; `from` : où la
// couche commence, en % de la bande (0 = contre la photo, 100 = bord de l'écran).
// Plusieurs flous de plus en plus forts donnent un vrai flou progressif ; un seul flou avec un
// dégradé laisserait voir l'image nette en transparence.
const LAYERS = [
  { blur: 2, from: 0 },
  { blur: 6, from: 18 },
  { blur: 14, from: 40 },
];
// Longueur du fondu de chaque couche, en % de la bande. Plus court = le flou arrive plus vite.
const RAMP = 30;
// Voile de la couleur du fond au bord de l'écran. 0 = flou seul, 1 = la photo disparaît.
const VEIL = 0.7;
// ────────────────────────────────────────────────────────────────────

/**
 * Bande floue fixe, au-dessus (« top ») ou en dessous (« bottom ») de la photo centrale : les
 * photos voisines passent derrière, seule celle du centre reste nette.
 *
 * L'opacité est posée sur chaque couche et pas sur la bande : un parent semi-transparent
 * empêcherait backdrop-filter de voir les photos derrière lui.
 */
export default function FocusBlur({
  side,
  visible,
  height,
}: {
  side: "top" | "bottom";
  visible: boolean;
  /** Hauteur de la bande (valeur CSS) : du bord de l'écran au bord de la photo. */
  height: string;
}) {
  const to = side === "top" ? "to top" : "to bottom";
  const layer = `absolute inset-0 transition-opacity duration-500 ease-[var(--ease-power2-out)] ${
    visible ? "opacity-100" : "opacity-0"
  }`;
  return (
    <div
      aria-hidden
      data-focus-blur={side}
      className={`pointer-events-none fixed inset-x-0 z-[5] mx-auto max-w-[808px] ${
        side === "top" ? "top-0" : "bottom-0"
      }`}
      style={{ height }}
    >
      {LAYERS.map(({ blur, from }) => {
        const mask = `linear-gradient(${to}, transparent ${from}%, #000 ${from + RAMP}%)`;
        return (
          <div
            key={blur}
            className={layer}
            style={{
              backdropFilter: `blur(${blur}px)`,
              WebkitBackdropFilter: `blur(${blur}px)`,
              maskImage: mask,
              WebkitMaskImage: mask,
            }}
          />
        );
      })}
      <div
        className={layer}
        style={{
          background: `linear-gradient(${to}, transparent, color-mix(in srgb, var(--background) ${VEIL * 100}%, transparent))`,
        }}
      />
    </div>
  );
}
