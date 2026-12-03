import { iconImage } from "../brand-image";

// Favicon : le « Ö » du logo sur fond bleu cobalt.
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return iconImage(64, 14);
}
