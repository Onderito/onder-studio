"use client";

import { useState } from "react";
import BottomSheet, { useBottomSheet } from "./BottomSheet";
import ExplorationContent from "./ExplorationContent";
import ProjectList from "./ProjectList";
import {
  explorationHref,
  explorationLinksIn,
  explorationsIn,
  type Exploration,
} from "../content/explorations";
import { useLang } from "./LangProvider";

/**
 * Explorations de l'accueil : même liste que les projets ; au clic, l'exploration s'ouvre
 * dans un grand panneau qui monte du bas (voir BottomSheet).
 * La page /explorations/… reste accessible (⌘-clic, lien partagé).
 */
export default function ExplorationList() {
  const sheet = useBottomSheet();
  const lang = useLang();
  // La dernière exploration ouverte reste affichée pendant l'animation de fermeture.
  const [active, setActive] = useState<Exploration | null>(null);

  const openHref = (href: string) => {
    const e = explorationsIn(lang).find((x) => explorationHref(x.slug, lang) === href);
    if (!e) return;
    setActive(e);
    sheet.open();
  };

  return (
    <>
      <ProjectList
        items={explorationLinksIn(lang)}
        onOpen={(item) => item.href && openHref(item.href)}
      />

      <BottomSheet sheet={sheet} label={active?.title}>
        {active && <ExplorationContent e={active} revealAttr="data-sheet-item" lang={lang} />}
      </BottomSheet>
    </>
  );
}
