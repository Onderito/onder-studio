"use client";

import type { ReactNode } from "react";
import { useT } from "./LangProvider";
import { useSheet } from "./useSheet";
import { useSheetDrag } from "./useSheetDrag";

/** À appeler dans le composant qui ouvre le panneau, puis à passer à <BottomSheet>. */
export const useBottomSheet = () => useSheet();

/**
 * Grand panneau qui monte du bas (services, explorations, mentions légales). On le ferme avec le bouton,
 * Échap, un clic sur le voile, ou en tirant le haut du panneau vers le bas.
 */
export default function BottomSheet({
  sheet,
  label,
  children,
}: {
  sheet: ReturnType<typeof useBottomSheet>;
  label?: string;
  children: ReactNode;
}) {
  const { dialog, close, dialogProps } = sheet;
  const t = useT();

  const handleProps = useSheetDrag(sheet);

  return (
    <dialog ref={dialog} aria-label={label} {...dialogProps}>
      {/* Voile clair (couleur du fond à 85 %) derrière le panneau. */}
      <div
        data-sheet-overlay
        className="absolute inset-0 bg-background/85"
        onClick={close}
      />

      {/* Panneau : monte du bas et prend presque tout l'écran, une bande de page reste visible en haut. */}
      <div
        data-sheet-panel
        className="absolute inset-x-0 bottom-0 top-[max(4dvh,24px)] flex flex-col rounded-t-[16px] border-t-[0.5px] border-muted/15 bg-background shadow-[0_-8px_32px_rgba(41,41,41,0.08)]"
      >
        {/* Barre du haut : poignée et « Fermer ». On peut la saisir et la tirer vers le bas. */}
        <div
          {...handleProps}
          className="relative flex shrink-0 cursor-grab touch-none select-none justify-end px-6 pb-3 pt-5 active:cursor-grabbing md:px-10"
        >
          <span
            aria-hidden
            className="absolute left-1/2 top-2 h-1 w-9 -translate-x-1/2 rounded-full bg-muted/20"
          />
          <button
            type="button"
            onClick={close}
            data-click-sound
            className="cursor-pointer text-muted transition-colors duration-300 ease-[var(--ease-power2-out)] hover:text-foreground"
          >
            {t.close}
          </button>
        </div>

        <div data-sheet-scroll className="flex-1 overflow-y-auto overscroll-contain">
          {/* L'espace vide au-dessus du titre se saisit aussi. */}
          <div aria-hidden {...handleProps} className="h-10 cursor-grab touch-none select-none active:cursor-grabbing" />
          {/* Même colonne que la page (sans les lignes guides). */}
          <div className="relative mx-auto w-full max-w-[808px] px-4 pb-16 md:pl-[18px] md:pr-3">
            <div className="flex w-full max-w-[778px] flex-col [&>:first-child]:mt-0">{children}</div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
