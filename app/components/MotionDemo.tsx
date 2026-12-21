"use client";

import { useRef } from "react";
import { prefersReducedMotion, useGSAP } from "../animations/gsap";
import { playFirst, replay, serviceDemo } from "../animations/demo-motion";
import DemoFooter, { DEMO_WIDTH, demoLinkClass } from "./DemoFooter";
import { useT } from "./LangProvider";

const IMAGE = "/images/services/demo-canape.webp";

/**
 * Démonstration du service « Animations » : la même fiche produit arrive deux fois en même
 * temps, avec une animation par défaut et avec un mouvement réglé. Se lance à l'ouverture, et se rejoue (réglages dans
 * animations/demo-motion.ts).
 */
export default function MotionDemo() {
  const root = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const first = useRef<gsap.core.Tween | null>(null);
  const t = useT();

  useGSAP(
    () => {
      if (!root.current) return;
      const tl = serviceDemo(root.current);
      timeline.current = tl;
      // Mouvements réduits : le résultat final, sans lecture automatique.
      if (prefersReducedMotion()) tl.progress(1);
      else first.current = playFirst(tl);
    },
    { scope: root },
  );

  const play = (slow: boolean) => {
    first.current?.kill();
    if (timeline.current) replay(timeline.current, slow);
  };

  const image = (
    // eslint-disable-next-line @next/next/no-img-element -- déjà à la bonne taille
    <img data-image src={IMAGE} alt="" width={800} height={600} className="size-full object-cover" />
  );

  return (
    <div ref={root} className={DEMO_WIDTH}>
      <div className="grid grid-cols-2 gap-4 md:gap-6">
        {/* Par défaut : un seul bloc */}
        <figure className="flex flex-col gap-3">
          <figcaption className="text-muted">{t.demoPlain}</figcaption>
          <div data-plain>
            <div className="aspect-[4/3] overflow-hidden rounded-[8px]">{image}</div>
            <p className="mt-3 text-foreground">Puffa</p>
            <p className="text-muted">{t.demoProduct}</p>
          </div>
        </figure>

        {/* Réglé : l'image s'ouvre, puis le texte monte ligne par ligne */}
        <figure className="flex flex-col gap-3">
          <figcaption className="text-muted">{t.demoTuned}</figcaption>
          <div>
            <div data-frame className="aspect-[4/3] overflow-hidden rounded-[8px]">
              {image}
            </div>
            <p className="mt-3 overflow-hidden text-foreground">
              <span data-line className="block">
                Puffa
              </span>
            </p>
            <p className="overflow-hidden text-muted">
              <span data-line className="block">
                {t.demoProduct}
              </span>
            </p>
          </div>
        </figure>
      </div>

      <DemoFooter note={t.demoNote}>
        <button type="button" onClick={() => play(false)} className={demoLinkClass}>
          {t.replay}
        </button>
        <button type="button" onClick={() => play(true)} className={demoLinkClass}>
          {t.slowMotion}
        </button>
      </DemoFooter>
    </div>
  );
}
