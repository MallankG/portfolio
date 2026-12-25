"use client";

import { useEffect, useState } from "react";
import { SCENES } from "@/lib/scenes";
import type { Pet } from "@/lib/projects";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const overshoot = (t: number) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);

/** Ties every floor's pieces and pets to scroll position. Renders only the skip button. */
export default function BuildEngine() {
  const [skipped, setSkipped] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const floors = SCENES.map((scene) => {
      const el = document.getElementById(scene.id)!;
      return {
        scene, el,
        stage: el.querySelector<HTMLElement>(".stage")!,
        card: el.querySelector<HTMLElement>(".card")!,
        log: el.querySelector<HTMLElement>(".log")!,
        chips: [...el.querySelectorAll<HTMLElement>(".chip")],
        parts: [...el.querySelectorAll<SVGGElement>(".p")],
        wires: [...el.querySelectorAll<SVGPathElement>(".w")],
        actors: [...el.querySelectorAll<SVGGElement>("[data-actor]")],
      };
    });
    let queued = 0;

    const render = () => {
      queued = 0;
      const flat = skipped || reduce.matches;
      document.documentElement.toggleAttribute("data-flat", flat);
      floors.forEach((f, i) => {
        const r = f.el.getBoundingClientRect();
        let p = flat ? 1 : clamp((52 - r.top) / Math.max(1, r.height - f.stage.offsetHeight));
        if (i === 0 && !flat) p = 0.6 + p * 0.4; // the opening view is never empty
        f.parts.forEach((g) => {
          const d = g.dataset, t = span(p, Number(d.a), Number(d.b)), k = 1 - overshoot(t);
          g.style.opacity = String(clamp(t * 4));
          g.setAttribute("transform", `translate(${Number(d.dx) * k} ${Number(d.dy) * k}) rotate(${Number(d.r) * k})`);
        });
        f.wires.forEach((w) => {
          const t = span(p, Number(w.dataset.a), Number(w.dataset.b));
          w.setAttribute("stroke-dashoffset", String(1 - t));
          w.style.opacity = t ? "1" : "0"; // round caps would otherwise show as dots
        });
        f.actors.forEach((actor) => {
          const keys = f.scene.moves[actor.dataset.actor as Pet];
          let n = 0;
          while (n < keys.length - 2 && p > keys[n + 1][0]) n++;
          const [a, x0, y0] = keys[n], [b, x1, y1, face] = keys[n + 1];
          const t = span(p, a, b), e = t * t * (3 - 2 * t);
          actor.setAttribute("transform", `translate(${x0 + (x1 - x0) * e} ${y0 + (y1 - y0) * e})`);
          actor.querySelector(".face")!.setAttribute("transform", `scale(${face * 1.15} 1.15)`);
          actor.firstElementChild!.classList.toggle("working", !flat && p > 0.02 && p < 0.92);
        });
        f.chips.forEach((c, j) => (c.style.opacity = String(0.3 + 0.7 * span(p, 0.4 + j * 0.1, 0.5 + j * 0.1))));
        f.card.toggleAttribute("data-done", p > 0.9);
        f.log.textContent = "> " + f.scene.log[Math.min(4, Math.floor(p * 5))];
      });
      const h = document.documentElement;
      h.style.setProperty("--progress", String(clamp(h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight))));
    };

    const tick = () => { if (!queued) queued = requestAnimationFrame(render); };
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    reduce.addEventListener("change", tick);
    render();
    return () => {
      cancelAnimationFrame(queued);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
      reduce.removeEventListener("change", tick);
    };
  }, [skipped]);

  return (
    <button type="button" aria-pressed={skipped} onClick={() => { setSkipped(!skipped); window.scrollTo(0, 0); }}>
      {skipped ? "Watch the build" : "Skip the build"}
    </button>
  );
}
