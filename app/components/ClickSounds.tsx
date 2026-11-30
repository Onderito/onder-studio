"use client";

import { useEffect } from "react";
import { installClickSounds } from "./sound";

/** Active le son de clic sur les éléments [data-click-sound] de tout le site. */
export default function ClickSounds() {
  useEffect(() => installClickSounds(), []);
  return null;
}
