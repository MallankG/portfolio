"use client";

import { useEffect, useState } from "react";
import { startBuild } from "@/lib/build";

/** Runs the build and renders the skip button. */
export default function BuildEngine() {
  const [skipped, setSkipped] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    let alive = true;

    const restart = () => {
      if (!alive) return;
      stop?.();
      const flat = skipped || reduce.matches;
      document.documentElement.toggleAttribute("data-flat", flat);
      stop = flat ? undefined : startBuild();
    };
    const progress = () => {
      const h = document.documentElement;
      h.style.setProperty("--progress", String(Math.min(1, h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight))));
    };

    document.fonts.ready.then(restart);
    window.addEventListener("scroll", progress, { passive: true });
    reduce.addEventListener("change", restart);
    return () => {
      alive = false;
      window.removeEventListener("scroll", progress);
      reduce.removeEventListener("change", restart);
      stop?.();
    };
  }, [skipped]);

  return (
    <button type="button" aria-pressed={skipped} onClick={() => { window.scrollTo(0, 0); setSkipped(!skipped); }}>
      {skipped ? "Watch the build" : "Skip the build"}
    </button>
  );
}
