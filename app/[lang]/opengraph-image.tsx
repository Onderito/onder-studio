import { logoImage } from "../brand-image";

// Image de partage (LinkedIn, iMessage, WhatsApp…) : le logo sur fond bleu cobalt.
export const alt = "Önder Studio.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return logoImage(size, 1.3);
}
