/*
 * Pictogrammes des vignettes projets : trait léger de 1.25px, 24 × 24, couleur du texte (currentColor).
 * Formes volontairement simples pour rester lisibles à petite taille, et toutes dans le même style.
 */

type IconProps = { className?: string };

const base = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.25,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

/** Flacon de vernis (Maison des Muses). */
export function NailPolishIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      {/* Bouchon */}
      <rect x="10" y="2.75" width="4" height="7" rx="1" />
      {/* Col */}
      <path d="M9 9.75h6v2.25H9z" />
      {/* Flacon */}
      <rect x="6.25" y="12" width="11.5" height="9.25" rx="2.25" />
      {/* Reflet */}
      <path d="M9.25 15v3.25" />
    </svg>
  );
}

/** Voiture de profil (Kokolimo). */
export function CarIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      {/* Carrosserie */}
      <path d="M5.2 16.25H3.75a.75.75 0 0 1-.75-.75v-2.1a1 1 0 0 1 .72-.96L6.1 11.7l1.95-3.05a1.5 1.5 0 0 1 1.26-.7h5.62a1.5 1.5 0 0 1 1.1.48l2.77 3.27 1.53.36a1 1 0 0 1 .77.97v2.47a.75.75 0 0 1-.75.75H18.8" />
      <path d="M8.8 16.25h6.4" />
      {/* Vitres */}
      <path d="M6.1 11.7h12.5M12.25 7.95v3.75" />
      {/* Roues */}
      <circle cx="7" cy="16.25" r="1.8" />
      <circle cx="17" cy="16.25" r="1.8" />
    </svg>
  );
}
