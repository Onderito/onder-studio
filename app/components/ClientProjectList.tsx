"use client";

import { projectLinksIn, projectsIn } from "../content/projects";
import { useLang } from "./LangProvider";
import SheetProjectList from "./SheetProjectList";

/**
 * Projets clients de l'accueil, ouverts dans un panneau qui raconte les choix.
 * Le lien de la ligne reste celui du site du client (⌘-clic).
 */
export default function ClientProjectList() {
  const lang = useLang();
  return <SheetProjectList items={projectLinksIn(lang)} projects={projectsIn(lang)} />;
}
