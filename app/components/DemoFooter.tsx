import type { ReactNode } from "react";

/** Même largeur pour les trois démonstrations, et pour les images des explorations. */
export const DEMO_WIDTH = "max-w-[560px]";

export const demoLinkClass =
  "cursor-pointer text-foreground underline decoration-from-font [text-underline-position:from-font] transition-opacity duration-300 ease-[var(--ease-power2-out)] hover:opacity-60";

/** Bas d'une démonstration de service : une phrase à gauche, les actions à droite. */
export default function DemoFooter({ note, children }: { note: string; children: ReactNode }) {
  return (
    <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
      <p className="text-muted">{note}</p>
      <div className="flex gap-4">{children}</div>
    </div>
  );
}
