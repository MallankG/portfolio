"use client";

import { useEffect, useState } from "react";
import { pet } from "@/lib/crew";
import { SCENES } from "@/lib/scenes";
import type { Pet } from "@/lib/projects";

// Nothing on the page appears by itself: every piece is a job that one pet fetches, carries home and fixes in place.
const CREW: Pet[] = ["beaver", "jelly", "pecker", "owl"];
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const FETCH = 0.2, FIX = 0.72; // job timeline: walk to the pile, carry, then hammer

type Point = { x: number; y: number };
type Order = Point & { working: boolean; face?: number };

const reset = (el: HTMLElement | SVGElement) => {
  el.style.opacity = el.style.translate = el.style.rotate = "";
  if (el instanceof SVGPathElement) el.removeAttribute("stroke-dashoffset");
  else if (el instanceof SVGElement) el.removeAttribute("transform");
  el.removeAttribute("data-fixing");
  [...el.querySelectorAll<HTMLElement>("[data-part]")].forEach((c) => (c.style.opacity = ""));
};

/** Puts one piece in the state for progress t, and says where its pet should be. */
function work(el: HTMLElement | SVGElement, t: number, side: 1 | -1): Order | null {
  reset(el);
  if (t >= 1) return null;
  const wire = el instanceof SVGPathElement;
  if (t <= 0) {
    el.style.opacity = "0";
    return null;
  }
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const carry = smooth(clamp((t - FETCH) / (FIX - FETCH)));

  if (wire) {
    // Wires are drawn by the pet walking their length.
    const draw = clamp((t - FETCH) / (1 - FETCH));
    el.setAttribute("stroke-dashoffset", String(1 - draw));
    if (!draw) el.style.opacity = "0";
    const m = el.getScreenCTM()!, at = el.getPointAtLength(draw * el.getTotalLength()).matrixTransform(m);
    return { x: at.x, y: at.y + 30, working: draw > 0 };
  }

  const r = el.getBoundingClientRect(); // measured before moving: this is the piece's home
  const home: Point = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  const pile: Point = { x: side < 0 ? 30 : vw - 30, y: Math.min(vh - 70, Math.max(120, home.y + 60)) };
  const dx = (pile.x - home.x) * (1 - carry), dy = (pile.y - home.y) * (1 - carry) - Math.sin(Math.PI * carry) * 50;
  const tilt = side * 8 * Math.sin(Math.PI * carry);
  el.style.opacity = t < FETCH ? "0" : "1";
  if (el instanceof SVGElement) {
    const unit = el.ownerSVGElement!.getScreenCTM()!.a || 1;
    el.setAttribute("transform", `translate(${dx / unit} ${dy / unit}) rotate(${tilt})`);
  } else {
    el.style.translate = `${dx}px ${dy}px`;
    el.style.rotate = `${r.width < 200 ? tilt : 0}deg`;
  }

  // Big cards keep their insides blank until hammered in, one part at a time.
  const parts = el.querySelectorAll<HTMLElement>("[data-part]");
  parts.forEach((c, i) => (c.style.opacity = t > FIX + ((1 - FIX) * i) / parts.length ? "1" : "0"));

  if (t < FETCH) return { ...pile, y: pile.y + 40, working: false };
  if (t < FIX) return { x: home.x + dx, y: home.y + dy + r.height / 2 + 58, working: false }; // holding it up from below
  el.toggleAttribute("data-fixing", true);
  return { x: side < 0 ? r.left - 16 : r.right + 16, y: Math.min(r.bottom, home.y + 36), working: true, face: -side };
}

/** Ties every piece of the page to scroll position. Renders the skip button and the four pets. */
export default function BuildEngine() {
  const [skipped, setSkipped] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const actors = CREW.map((key) => document.querySelector<HTMLElement>(`.worker[data-worker="${key}"]`)!);
    const at: (Point & { face: number })[] = CREW.map((_, i) => ({ x: i % 2 ? window.innerWidth + 60 : -60, y: window.innerHeight - 20, face: i % 2 ? -1 : 1 }));
    const born = performance.now();
    let frame = 0;

    const render = (now: number) => {
      frame = 0;
      const flat = skipped || reduce.matches;
      const vh = window.innerHeight, vw = document.documentElement.clientWidth;
      document.documentElement.toggleAttribute("data-flat", flat);
      actors.forEach((a) => (a.hidden = flat));
      const orders: (Order | null)[] = CREW.map(() => null);
      let again = false;

      SCENES.forEach((scene, n) => {
        const el = document.getElementById(scene.id)!;
        const stage = el.querySelector<HTMLElement>(".stage")!;
        const r = el.getBoundingClientRect();
        const pinned = getComputedStyle(stage).position === "sticky";
        const travel = pinned ? r.height - stage.offsetHeight + vh * 0.5 - 52 : r.height;
        let p = flat ? 1 : clamp((vh * 0.5 - r.top) / Math.max(1, travel));
        if (n === 0 && !flat) {
          p = Math.max(p, clamp((now - born) / 9000)); // the opening floor builds itself while you watch
          if (p < 1) again = true;
        }
        // Card frame first, then the drawing in its authored order, then the words.
        const art = [...el.querySelectorAll<SVGElement>(".p, .w")].sort((a, b) => Number(a.dataset.a) - Number(b.dataset.a));
        const jobs = [el.querySelector<HTMLElement>(".card")!, ...art, ...el.querySelectorAll<HTMLElement>(".card [data-job]")];
        const slot = 0.94 / (jobs.length + CREW.length - 1); // four jobs run at once, one per pet
        const onScreen = r.top < vh * 0.5 && r.bottom > vh * 0.5;
        jobs.forEach((job, i) => {
          const order = work(job, flat ? 1 : (p - i * slot) / (slot * CREW.length), i % 2 ? 1 : -1);
          if (order && onScreen) orders[i % CREW.length] = order;
        });
        el.querySelector(".card")!.toggleAttribute("data-done", p > 0.97);
        el.querySelector(".log")!.textContent = "> " + scene.log[Math.min(4, Math.floor(p * 5))];
      });

      document.querySelectorAll<HTMLElement>("[data-flow]").forEach((job, i) => {
        const top = job.getBoundingClientRect().top;
        const order = work(job, flat || top < 0 ? 1 : (vh * 0.98 - top) / (vh * 0.42), i % 2 ? 1 : -1);
        if (order) orders[i % CREW.length] ??= order;
      });

      // Pets walk to their orders rather than jumping there.
      const small = vw < 560;
      actors.forEach((actor, i) => {
        const order = orders[i];
        const goal = order ?? { x: [28, vw - 28, 84, vw - 84][i], y: vh - 8, working: false };
        const a = at[i], gapX = goal.x - a.x, gapY = goal.y - a.y;
        const moving = Math.hypot(gapX, gapY) > 1.5;
        a.x += gapX * 0.22;
        a.y += gapY * 0.22;
        if (order?.face) a.face = order.face;
        else if (Math.abs(gapX) > 4) a.face = Math.sign(gapX);
        const hop = moving && CREW[i] !== "jelly" ? Math.abs(Math.sin(now / 90)) * 5 : 0;
        const x = Math.min(vw - 26, Math.max(26, a.x)), y = Math.min(vh - 4, Math.max(110, a.y));
        actor.style.transform = `translate(${x}px, ${y - hop}px) scale(${(order ? 1 : 0.8) * (small ? 0.72 : 1)})`;
        (actor.firstElementChild as SVGElement).style.transform = `scaleX(${a.face})`;
        actor.style.opacity = !order && small ? "0" : "1"; // resting pets would cover text on phones
        actor.querySelector(".pet")!.classList.toggle("working", goal.working);
        if (moving && !flat) again = true;
      });

      const h = document.documentElement;
      h.style.setProperty("--progress", String(clamp(h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight))));
      if (again) tick();
    };

    const tick = () => { if (!frame) frame = requestAnimationFrame(render); };
    const filtered = new MutationObserver(tick); // the project filter swaps cards without any scrolling
    filtered.observe(document.getElementById("projects")!, { childList: true, subtree: true });
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    reduce.addEventListener("change", tick);
    tick();
    return () => {
      cancelAnimationFrame(frame);
      filtered.disconnect();
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
      reduce.removeEventListener("change", tick);
    };
  }, [skipped]);

  return (
    <>
      <button type="button" aria-pressed={skipped} onClick={() => { setSkipped(!skipped); window.scrollTo(0, 0); }}>
        {skipped ? "Watch the build" : "Skip the build"}
      </button>
      {CREW.map((key) => (
        <div key={key} className="worker" data-worker={key} aria-hidden="true" hidden>
          <svg viewBox="-45 -95 90 100" dangerouslySetInnerHTML={{ __html: pet(key) }} />
        </div>
      ))}
    </>
  );
}
