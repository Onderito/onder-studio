import type { Metadata } from "next";
import PageReveal from "../../components/PageReveal";
import Voyages from "../../components/Voyages";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/voyages">): Promise<Metadata> {
  const { lang } = await params;
  return lang === "en"
    ? {
        title: "Travels",
        description: "My travels, told through images and music.",
        alternates: { languages: { fr: "/voyages", en: "/en/voyages" } },
      }
    : {
        title: "Voyages",
        description: "Mes voyages, racontés en images et en musique.",
        alternates: { languages: { fr: "/voyages", en: "/en/voyages" } },
      };
}

export default function VoyagesPage() {
  return (
    <>
      {/* Fait apparaître le « Studio. » du logo (caché en CSS avant son entrée). */}
      <PageReveal />
      <Voyages />
    </>
  );
}
