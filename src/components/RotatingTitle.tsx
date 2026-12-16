"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { ScrambleText } from "./ScrambleText";

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * Cycles through titles with the same scramble effect as the rest of the hero.
 * Screen readers get the full list once; reduced motion swaps without the scramble.
 */
export function RotatingTitle({ titles, hold = 2600 }: { titles: string[]; hold?: number }) {
  const [i, setI] = useState(0);
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(REDUCED).matches, () => false);

  useEffect(() => {
    // the extra time covers the scramble itself, so each title is readable for `hold` ms
    const id = setInterval(() => setI((n) => (n + 1) % titles.length), hold + (reduced ? 0 : 900));
    return () => clearInterval(id);
  }, [titles.length, hold, reduced]);

  const text = `${titles[i]}.`;
  return (
    <>
      <span className="sr-only">{titles.join(", ")}.</span>
      <span aria-hidden="true" className="whitespace-nowrap">
        {reduced ? text : <ScrambleText text={text} speed={28} />}
      </span>
    </>
  );
}
