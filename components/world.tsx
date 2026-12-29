"use client";

import { useEffect, useRef, useState } from "react";
import { createIsland, type Shots } from "@/lib/island";

const stops = () => [...document.querySelectorAll<HTMLElement>("[data-stop]")];

/** Draws the island behind the page and moves it with the scroll. */
export default function World({ shots }: { shots: Shots }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [skipped, setSkipped] = useState(false);
  const flat = useRef(false);

  useEffect(() => { flat.current = skipped; }, [skipped]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const go = (i: number) => window.scrollTo({ top: stops()[i].offsetTop, behavior: reduce.matches ? "auto" : "smooth" });
    let island: ReturnType<typeof createIsland>;
    try {
      island = createIsland(canvas.current!, shots, go);
    } catch {
      return; // no WebGL: the page reads fine on the plain sky
    }
    let frame = 0;
    const born = performance.now();
    const loop = () => {
      const y = window.scrollY, tops = stops().map((s) => s.offsetTop);
      let i = tops.length - 1;
      while (i > 0 && y < tops[i] - 1) i--;
      const next = tops[i + 1] ?? document.documentElement.scrollHeight;
      const s = i + Math.min(0.999, Math.max(0, (y - tops[i]) / (next - tops[i])));
      const still = flat.current || reduce.matches;
      // with motion off, show the stop being read, finished
      island.render(still ? Math.round(s) : i === tops.length - 1 ? tops.length - 1 : s, Math.min(1, (performance.now() - born) / 3200), still);
      document.documentElement.style.setProperty("--progress", String(y / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    const resize = () => island.resize();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      island.dispose();
    };
  }, [shots]);

  return (
    <>
      <canvas ref={canvas} className="world" aria-hidden="true" />
      <button type="button" className="skip" aria-pressed={skipped} onClick={() => setSkipped(!skipped)}>
        {skipped ? "Animate the island" : "Skip the animation"}
      </button>
    </>
  );
}
