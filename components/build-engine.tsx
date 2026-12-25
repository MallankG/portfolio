"use client";

import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { startBuild } from "@/lib/build";

/** Runs the GSAP build and renders the skip button. */
export default function BuildEngine() {
  const [skipped, setSkipped] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    let timer = 0, alive = true, width = window.innerWidth, height = window.innerHeight;

    const rebuild = () => {
      if (!alive) return;
      stop?.();
      const flat = skipped || reduce.matches;
      document.documentElement.toggleAttribute("data-flat", flat);
      stop = flat ? undefined : startBuild();
    };
    const resized = () => {
      // Phone address bars change the height while scrolling; that is not worth a rebuild.
      if (window.innerWidth === width && Math.abs(window.innerHeight - height) < 120) return;
      width = window.innerWidth;
      height = window.innerHeight;
      clearTimeout(timer);
      timer = window.setTimeout(rebuild, 200);
    };
    const progress = () => {
      const h = document.documentElement;
      h.style.setProperty("--progress", String(Math.min(1, h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight))));
    };
    // The project filter changes the page height, which moves every trigger below it.
    let refresh = 0;
    const grown = new ResizeObserver(() => {
      clearTimeout(refresh);
      refresh = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });

    document.fonts.ready.then(() => { rebuild(); grown.observe(document.querySelector("main")!); });
    window.addEventListener("resize", resized);
    window.addEventListener("scroll", progress, { passive: true });
    reduce.addEventListener("change", rebuild);
    return () => {
      alive = false;
      clearTimeout(timer);
      clearTimeout(refresh);
      grown.disconnect();
      window.removeEventListener("resize", resized);
      window.removeEventListener("scroll", progress);
      reduce.removeEventListener("change", rebuild);
      stop?.();
    };
  }, [skipped]);

  return (
    <button type="button" aria-pressed={skipped} onClick={() => { window.scrollTo(0, 0); setSkipped(!skipped); }}>
      {skipped ? "Watch the build" : "Skip the build"}
    </button>
  );
}
