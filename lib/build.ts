// One crew of four for the whole page. Every piece is a job owned by one pet, and a pet's jobs never overlap,
// so at most four things are ever being built. GSAP draws each job; scroll position decides how far along it is.
import gsap from "gsap";
import { pet } from "./crew";
import { SCENES } from "./scenes";
import type { Pet } from "./projects";

const CREW: Pet[] = ["beaver", "jelly", "pecker", "owl"];
const INTRO = 900, INTRO_MS = 4000; // the opening floor is on screen at load, so it gets "virtual scroll" of its own
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const CLOSED = "inset(-10% 100% -10% -24px)", OPEN = "inset(-10% 0% -10% -24px)"; // the left margin keeps list bullets

type Spot = { x: number; y: number; face: number; knock?: boolean };
type Job = { start: number; end: number; anim: gsap.core.Timeline; spot: (t: number) => Spot };

const timeline = () => gsap.timeline({ paused: true }).to({}, { duration: 1 }, 0);
const wipe = (tl: gsap.core.Timeline, el: Element, at: number, duration: number) =>
  tl.fromTo(el, { clipPath: CLOSED }, { clipPath: OPEN, duration, ease: "none" }, at);
/** Under the line of text being written. */
const along = (el: Element, t: number): Spot => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width * clamp(t), y: r.bottom + 40, face: 1, knock: true };
};

/** A shape in a drawing: fetched from the side, carried home, hammered in. */
function piece(el: SVGElement, side: number): Omit<Job, "start" | "end"> {
  const r = el.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  const unit = el.ownerSVGElement!.getScreenCTM()!.a || 1;
  const dx = ((side < 0 ? 24 : vw - 24) - (r.left + r.width / 2)) / unit;
  const anim = timeline()
    .fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, 0)
    .fromTo(el, { x: dx, y: 30 / unit, rotation: side * 8 }, { x: 0, y: 0, rotation: 0, duration: 0.6, ease: "power1.inOut" }, 0.15);
  return {
    anim,
    spot: (t) => {
      const b = el.getBoundingClientRect();
      if (t < 0.75) return { x: b.left + b.width / 2, y: b.bottom + 52, face: -side };
      return { x: side < 0 ? b.left - 14 : b.right + 14, y: Math.min(b.bottom, b.top + b.height / 2 + 36), face: -side, knock: true };
    },
  };
}

/** A wire: the pet walks it and the wire follows. */
function wire(el: SVGPathElement): Omit<Job, "start" | "end"> {
  const length = el.getTotalLength();
  const anim = timeline()
    .fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 0.15)
    .fromTo(el, { attr: { "stroke-dashoffset": 1 } }, { attr: { "stroke-dashoffset": 0 }, duration: 0.85, ease: "none" }, 0.15);
  return {
    anim,
    spot: (t) => {
      const drawn = clamp((t - 0.15) / 0.85);
      const q = el.getPointAtLength(drawn * length).matrixTransform(el.getScreenCTM()!);
      return { x: q.x, y: q.y + 30, face: 1, knock: drawn > 0 };
    },
  };
}

/** A card: pushed in from the side, then its contents are written one after another. */
function card(el: HTMLElement, parts: Element[], side: number): Omit<Job, "start" | "end"> {
  const anim = timeline().fromTo(el, { x: side * 220, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.45, ease: "power2.out" }, 0);
  const each = 0.5 / Math.max(1, parts.length);
  parts.forEach((part, i) => wipe(anim, part, 0.45 + i * each, each));
  return {
    anim,
    spot: (t) => {
      if (t >= 0.45 && parts.length) {
        const i = Math.min(parts.length - 1, Math.floor((t - 0.45) / each));
        return along(parts[i], (t - 0.45 - i * each) / each);
      }
      const r = el.getBoundingClientRect();
      return { x: side < 0 ? r.left - 16 : r.right + 16, y: r.top + 70, face: -side };
    },
  };
}

/** Measures the page (at rest) and hands every piece to a pet, with the scroll range in which to build it. */
function plan() {
  const crews: Job[][] = CREW.map(() => []);
  const floors: { section: Element; scene: (typeof SCENES)[number]; from: number; to: number }[] = [];
  const vh = window.innerHeight;
  let n = 0;
  const give = (job: Omit<Job, "start" | "end">, start: number, end: number) => crews[n++ % CREW.length].push({ ...job, start, end });

  SCENES.forEach((scene, f) => {
    const section = document.getElementById(scene.id)!;
    const top = section.getBoundingClientRect().top + window.scrollY;
    // Starts as the floor comes on screen and is done when it fills the view.
    const from = f ? top - vh * 0.8 : -INTRO, to = f ? top - 52 : 0;
    floors.push({ section, scene, from, to });
    const art = [...section.querySelectorAll<SVGElement>(".p, .w")].sort((a, b) => Number(a.dataset.a) - Number(b.dataset.a));
    const box = section.querySelector<HTMLElement>(".card")!;
    const count = art.length + 1;
    const length = (to - from) / Math.ceil(count / CREW.length);
    n = 0;
    art.forEach((el, i) => {
      const at = from + Math.floor(i / CREW.length) * length;
      give(el instanceof SVGPathElement ? wire(el) : piece(el, i % 2 ? 1 : -1), at, at + length);
    });
    const at = from + Math.floor(art.length / CREW.length) * length;
    give(card(box, [...box.querySelectorAll("[data-job]")], f % 2 ? 1 : -1), at, at + length);
  });

  document.querySelectorAll<HTMLElement>("[data-flow]").forEach((el, i) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    const side = i % 2 ? 1 : -1;
    const job = el.classList.contains("room")
      ? card(el, [...el.querySelectorAll("[data-part]")], side)
      : { anim: wipe(timeline(), el, 0, 1), spot: (t: number) => along(el, t) };
    give(job, top - vh, top - vh * 0.5);
  });

  // Walk each pet's list backwards: finish by the deadline, and start earlier if the next job needs the room.
  crews.forEach((jobs) => {
    jobs.sort((a, b) => a.end - b.end);
    let next = Infinity;
    for (let i = jobs.length - 1; i >= 0; i--) {
      const job = jobs[i];
      job.end = Math.min(job.end, next);
      job.start = Math.min(job.start, job.end - 60);
      next = job.start;
    }
  });
  return { crews, floors };
}

/** Sets up the whole page and returns the function that puts it back to its finished state. */
export function startBuild() {
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = CREW.map((key) => `<div class="worker" data-worker="${key}"><svg viewBox="-45 -95 90 100">${pet(key)}</svg></div>`).join("");
  document.body.appendChild(layer);
  const workers = [...layer.children] as HTMLElement[];
  const at = workers.map((_, i) => ({ x: i % 2 ? window.innerWidth + 60 : -60, y: window.innerHeight - 20 }));

  let context: gsap.Context | undefined;
  let current: ReturnType<typeof plan>;
  const born = performance.now();
  let virtual = window.scrollY < 40 ? -INTRO : window.scrollY;

  const layout = () => {
    context?.revert();
    context = gsap.context(() => { current = plan(); });
    frame();
  };

  const frame = () => {
    const y = window.scrollY, vh = window.innerHeight, vw = document.documentElement.clientWidth;
    const ratio = gsap.ticker.deltaRatio() || 1; // no value until the clock has ticked once
    const intro = Math.min(0, -INTRO + (INTRO * (performance.now() - born)) / INTRO_MS);
    const goalScroll = y + intro * Math.max(0, 1 - y / 200);
    virtual += (goalScroll - virtual) * Math.min(1, 0.18 * ratio);
    if (Math.abs(goalScroll - virtual) < 0.5) virtual = goalScroll;

    current.floors.forEach(({ section, scene, from, to }) => {
      const p = clamp((virtual - from) / (to - from));
      section.querySelector(".card")!.toggleAttribute("data-done", p > 0.99);
      const log = section.querySelector(".log")!, line = "> " + scene.log[Math.min(4, Math.floor(p * 5))];
      if (log.textContent !== line) log.textContent = line;
    });

    const small = vw < 560;
    current.crews.forEach((jobs, i) => {
      let busy: Job | undefined;
      for (const job of jobs) {
        const t = clamp((virtual - job.start) / (job.end - job.start));
        if (job.anim.progress() !== t) job.anim.progress(t);
        if (t > 0 && t < 1) busy = job;
      }
      const spot = busy?.spot(clamp((virtual - busy.start) / (busy.end - busy.start)));
      const goal = spot ?? { x: [30, vw - 30, 86, vw - 86][i], y: vh - 10, face: i % 2 ? -1 : 1, knock: false };
      const pos = at[i], ease = Math.min(1, 0.2 * ratio);
      pos.x += (clamp(goal.x, 26, vw - 26) - pos.x) * ease;
      pos.y += (clamp(goal.y, 120, vh - 6) - pos.y) * ease;
      const walking = Math.hypot(goal.x - pos.x, goal.y - pos.y) > 24;
      const w = workers[i];
      w.style.transform = `translate(${pos.x}px, ${pos.y}px) scale(${(small ? 0.7 : 1) * (spot ? 1 : 0.8)})`;
      (w.firstElementChild as SVGElement).style.transform = `scaleX(${walking ? Math.sign(goal.x - pos.x) || goal.face : goal.face})`;
      w.toggleAttribute("data-knock", !!goal.knock && !walking);
      w.querySelector(".pet")!.classList.toggle("working", !!spot);
    });
  };

  // Resizing, or filtering the projects, moves everything: measure again.
  let timer = 0, width = window.innerWidth, height = window.innerHeight, page = 0;
  const later = () => { clearTimeout(timer); timer = window.setTimeout(layout, 200); };
  const resized = () => {
    // Phone address bars change the height while scrolling; that is not worth a re-measure.
    if (window.innerWidth === width && Math.abs(window.innerHeight - height) < 120) return;
    width = window.innerWidth;
    height = window.innerHeight;
    later();
  };
  const main = document.querySelector("main")!;
  const grown = new ResizeObserver(() => {
    if (main.offsetHeight !== page) { page = main.offsetHeight; later(); }
  });

  layout();
  page = main.offsetHeight;
  grown.observe(main);
  window.addEventListener("resize", resized);
  gsap.ticker.add(frame);
  return () => {
    gsap.ticker.remove(frame);
    clearTimeout(timer);
    grown.disconnect();
    window.removeEventListener("resize", resized);
    context?.revert();
    layer.remove();
    document.querySelectorAll(".card[data-done]").forEach((c) => c.removeAttribute("data-done"));
  };
}
