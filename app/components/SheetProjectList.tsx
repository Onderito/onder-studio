"use client";

import { useState } from "react";
import BottomSheet, { useBottomSheet } from "./BottomSheet";
import ExplorationContent from "./ExplorationContent";
import ProjectList, { type ProjectItem } from "./ProjectList";
import type { Exploration } from "../content/explorations";
import { useLang } from "./LangProvider";

/**
 * Liste de l'accueil (projets clients, explorations) : au clic, le projet s'ouvre dans un grand
 * panneau qui monte du bas (voir BottomSheet). Les deux tableaux sont dans le même ordre.
 */
export default function SheetProjectList({
  items,
  projects,
}: {
  items: ProjectItem[];
  projects: Exploration[];
}) {
  const sheet = useBottomSheet();
  const lang = useLang();
  // Le dernier projet ouvert reste affiché pendant l'animation de fermeture.
  const [active, setActive] = useState<Exploration | null>(null);

  return (
    <>
      <ProjectList
        items={items}
        onOpen={(item) => {
          const project = projects[items.indexOf(item)];
          if (!project) return;
          setActive(project);
          sheet.open();
        }}
      />

      <BottomSheet sheet={sheet} label={active?.title}>
        {active && <ExplorationContent e={active} revealAttr="data-sheet-item" lang={lang} />}
      </BottomSheet>
    </>
  );
}
