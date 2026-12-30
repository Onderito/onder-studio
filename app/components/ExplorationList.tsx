"use client";

import { explorationLinksIn, explorationsIn } from "../content/explorations";
import { useLang } from "./LangProvider";
import SheetProjectList from "./SheetProjectList";

/**
 * Explorations de l'accueil, ouvertes dans un panneau.
 * La page /explorations/… reste accessible (⌘-clic, lien partagé).
 */
export default function ExplorationList() {
  const lang = useLang();
  return <SheetProjectList items={explorationLinksIn(lang)} projects={explorationsIn(lang)} />;
}
