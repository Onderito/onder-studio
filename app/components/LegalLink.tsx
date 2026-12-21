"use client";

import Link from "next/link";
import { localePath } from "../i18n";
import BottomSheet, { useBottomSheet } from "./BottomSheet";
import LegalContent, { legalCopy } from "./LegalContent";
import { useLang } from "./LangProvider";

/**
 * Lien « Mentions légales » du pied de page : ouvre le même panneau que les explorations.
 * La page /mentions-legales reste accessible (⌘-clic, lien partagé, moteurs de recherche).
 */
export default function LegalLink() {
  const sheet = useBottomSheet();
  const lang = useLang();
  const { title } = legalCopy[lang];

  return (
    <>
      <Link
        href={localePath(lang, "/mentions-legales")}
        aria-haspopup="dialog"
        data-click-sound
        onClick={(e) => {
          // ⌘-clic, Ctrl-clic, Maj-clic : comportement normal du lien (nouvel onglet…).
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          sheet.open();
        }}
        className="transition-colors duration-300 ease-[var(--ease-power2-out)] hover:text-foreground"
      >
        {title}
      </Link>

      {/* Le pied de page est en 12px : le panneau reprend la taille du site. */}
      <div className="contents text-[14px]">
        <BottomSheet sheet={sheet} label={title}>
          <LegalContent revealAttr="data-sheet-item" lang={lang} />
        </BottomSheet>
      </div>
    </>
  );
}
