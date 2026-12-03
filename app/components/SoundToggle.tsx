"use client";

import { useT } from "./LangProvider";
import { playClick, setSoundOn, useSoundOn } from "./sound";

/**
 * Bouton « Son activé / Son coupé » : réglage global, mémorisé, le même sur toutes les pages.
 * En réactivant le son, le clic se fait entendre (on sait tout de suite que c'est revenu).
 */
export default function SoundToggle({ className = "" }: { className?: string }) {
  const on = useSoundOn();
  const t = useT();
  return (
    <button
      type="button"
      onClick={() => {
        setSoundOn(!on);
        if (!on) playClick();
      }}
      aria-pressed={on}
      className={`flex h-9 cursor-pointer items-center justify-center rounded-[4px] px-[10px] text-muted transition-colors duration-300 ease-[var(--ease-power2-out)] hover:text-foreground ${className}`}
    >
      {on ? t.soundOn : t.soundOff}
    </button>
  );
}
