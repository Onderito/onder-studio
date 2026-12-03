import { iconImage } from "../brand-image";

// Icône d'écran d'accueil (iPhone) : carrée, iOS arrondit lui-même les coins.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return iconImage(180, 0);
}
