// One crew of four for the whole page. Every piece is a job owned by one pet, and a pet's jobs never overlap,
// so at most four things are ever being built. GSAP draws each job; scroll position decides how far along it is.
import gsap from "gsap";
import { pet } from "./crew";
import { burst } from "./fx";
import { SCENES } from "./scenes";
import type { Pet } from "./projects";

const CREW: Pet[] = ["beaver", "jelly", "pecker", "owl"];
const NAMES: Record<Pet, string> = { owl: "Plan", beaver: "Frame", pecker: "Detail", jelly: "Lift" };
const CHAT: Record<Pet, string> = { owl: "checking the blueprint", beaver: "anyone seen my nails?", pecker: "that one was crooked", jelly: "floating by" };
const INTRO = 900, INTRO_MS = 4000; // the opening floor is on screen at load, so it gets "virtual scroll" of its own
/** Where a pet with nothing to build is: each one crosses the screen its own way, turning at the edges. */
function roam(key: Pet, seconds: number, vw: number, vh: number): Spot {
  const [period, phase] = { owl: [16, 0.1], pecker: [12, 0.6], jelly: [26, 0.35], beaver: [20, 0.85] }[key];
  const turn = (seconds / period + phase) % 1;
  const face = turn < 0.5 ? 1 : -1;
  const x = 40 + (vw - 80) * (1 - Math.abs(1 - 2 * turn));
  const y = {
    owl: vh * 0.24 + Math.sin(seconds * 1.3) * 34, // long glides
    pecker: vh * 0.44 - Math.abs(Math.sin(seconds * 2.6)) * 56, // woodpeckers bound as they fly
    jelly: vh * 0.66 - Math.sin(seconds * 2.1) * 26 + Math.sin(seconds * 0.4) * vh * 0.12, // pulse, sink, pulse
    beaver: vh - 10, // stays on the ground
  }[key];
  return { x, y, face };
}
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const CLOSED = "inset(-10% 100% -10% -24px)", OPEN = "inset(-10% 0% -10% -24px)"; // the left margin keeps list bullets

type Spot = { x: number; y: number; face: number; knock?: boolean; peck?: boolean };
type Task = {
  anim: gsap.core.Timeline;
  spot: (t: number) => Spot;
  label: string;
  /** Where a free pet can lend a hand, if anywhere. */
  help?: (t: number) => Spot | undefined;
  /** The moment the piece is fixed, and what flies off it. */
  hit?: { at: number; el: Element; fx: "dust" | "spark" | "zap" };
};
type Job = Task & { start: number; end: number };

const timeline = () => gsap.timeline({ paused: true }).to({}, { duration: 1 }, 0);
const wipe = (tl: gsap.core.Timeline, el: Element, at: number, duration: number) =>
  tl.fromTo(el, { clipPath: CLOSED }, { clipPath: OPEN, duration, ease: "none" }, at);
/** Under the line of text being written. */
const along = (el: Element, t: number): Spot => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width * clamp(t), y: r.bottom + 40, face: 1, knock: true };
};

/** A shape in a drawing. Each pet brings it in its own way and fixes it with its own move. */
function piece(el: SVGElement, side: number, who: Pet): Task {
  const r = el.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  const unit = el.ownerSVGElement!.getScreenCTM()!.a || 1;
  const edge = (side < 0 ? 24 : vw - 24) - (r.left + r.width / 2);
  const from = {
    beaver: { x: edge, y: 30, rotation: side * 8, scale: 1 }, // hauled along from the side
    pecker: { x: side * 170, y: -190, rotation: side * 25, scale: 1 }, // flown in from above
    jelly: { x: side * 40, y: 190, rotation: 0, scale: 1 }, // floated up from below
    owl: { x: side * 60, y: -30, rotation: 0, scale: 0.15 }, // sketched into being
  }[who];
  const anim = timeline()
    .fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, 0)
    .fromTo(el, { x: from.x / unit, y: from.y / unit, rotation: from.rotation, scale: from.scale, transformOrigin: "50% 100%" },
      { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.6, ease: who === "jelly" ? "sine.inOut" : "power1.inOut" }, 0.15)
    // it lands with some weight
    .fromTo(el, { scaleX: 1, scaleY: 1 }, { scaleX: 1.12, scaleY: 0.84, duration: 0.07, yoyo: true, repeat: 1, immediateRender: false }, 0.76);
  const spot = (t: number): Spot => {
    const b = el.getBoundingClientRect(), mid = b.left + b.width / 2;
    if (t < 0.75) {
      if (who === "pecker") return { x: mid, y: b.top + 14, face: -side };
      if (who === "owl") return { x: side < 0 ? b.left - 30 : b.right + 30, y: b.bottom + 20, face: -side };
      return { x: mid, y: b.bottom + 52, face: -side };
    }
    const beside = { x: side < 0 ? b.left - 14 : b.right + 14, y: Math.min(b.bottom, b.top + b.height / 2 + 36), face: -side };
    if (who === "jelly") return { ...beside, x: mid, y: b.bottom + 52 };
    return { ...beside, knock: who === "beaver", peck: who === "pecker" };
  };
  return {
    anim,
    spot,
    label: el.textContent?.trim() || "a part",
    // a free pet waits at the pile and tosses the piece over
    help: (t) => (who === "beaver" && t < 0.4 ? { x: side < 0 ? 40 : vw - 40, y: el.getBoundingClientRect().bottom + 60, face: -side, knock: t > 0.12 && t < 0.3 } : undefined),
    hit: { at: 0.76, el, fx: who === "pecker" ? "spark" : who === "jelly" ? "zap" : "dust" },
  };
}

/** A wire: the pet walks it and the wire follows. */
function wire(el: SVGPathElement): Task {
  const length = el.getTotalLength();
  const anim = timeline()
    .fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 0.15)
    .fromTo(el, { attr: { "stroke-dashoffset": 1 } }, { attr: { "stroke-dashoffset": 0 }, duration: 0.85, ease: "none" }, 0.15);
  return {
    anim,
    label: "a connection",
    spot: (t) => {
      const drawn = clamp((t - 0.15) / 0.85);
      const q = el.getPointAtLength(drawn * length).matrixTransform(el.getScreenCTM()!);
      return { x: q.x, y: q.y + 30, face: 1, knock: drawn > 0 };
    },
  };
}

/** A card: pushed in from the side, then its contents are written one after another. */
function card(el: HTMLElement, parts: Element[], side: number): Task {
  const anim = timeline().fromTo(el, { x: side * 220, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.45, ease: "power2.out" }, 0);
  // the frame lands with a small squash before anything is written on it
  anim.fromTo(el, { scaleY: 1 }, { scaleY: 0.985, duration: 0.03, yoyo: true, repeat: 1, immediateRender: false }, 0.45);
  const each = 0.5 / Math.max(1, parts.length);
  parts.forEach((part, i) => wipe(anim, part, 0.45 + i * each, each));
  return {
    anim,
    label: el.querySelector("h1, h2, h3")?.textContent ?? "a card",
    // big cards take two: a free pet pushes the other side
    help: (t) => {
      if (t >= 0.45) return undefined;
      const r = el.getBoundingClientRect();
      return { x: side < 0 ? r.right + 16 : r.left - 16, y: r.top + 70, face: side };
    },
    hit: { at: 0.45, el, fx: "dust" },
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
  SCENES.forEach((scene, f) => {
    const section = document.getElementById(scene.id)!;
    const top = section.getBoundingClientRect().top + window.scrollY;
    // Starts as the floor comes on screen and is done when it fills the view.
    const from = f ? top - vh * 0.8 : -INTRO, to = f ? top - 52 : 0;
    floors.push({ section, scene, from, to });
    const art = [...section.querySelectorAll<SVGElement>(".p, .w")].sort((a, b) => Number(a.dataset.a) - Number(b.dataset.a));
    const box = section.querySelector<HTMLElement>(".card")!;
    const mine: ((who: Pet) => Task)[][] = CREW.map(() => []);
    const lightest = () => mine.reduce((best, list, i) => (list.length < mine[best].length ? i : best), 0);
    let wires = 0;
    art.forEach((el, i) => {
      if (el instanceof SVGPathElement) mine[wires++ < 4 ? CREW.indexOf("owl") : lightest()].push(() => wire(el));
      else mine[lightest()].push((who) => piece(el, i % 2 ? 1 : -1, who));
    });
    mine[lightest()].push(() => card(box, [...box.querySelectorAll("[data-job]")], f % 2 ? 1 : -1));
    mine.forEach((list, i) => {
      const length = (to - from) / list.length;
      list.forEach((make, k) => crews[i].push({ ...make(CREW[i]), start: from + k * length, end: from + (k + 1) * length }));
    });
  });

  document.querySelectorAll<HTMLElement>("[data-flow]").forEach((el, i) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    const side = i % 2 ? 1 : -1;
    const job: Task = el.classList.contains("room")
      ? card(el, [...el.querySelectorAll("[data-part]")], side)
      : { anim: wipe(timeline(), el, 0, 1), spot: (t: number) => along(el, t), label: el.textContent?.trim().slice(0, 28) ?? "a list" };
    crews[i % CREW.length].push({ ...job, start: top - vh, end: top - vh * 0.5 });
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
  layer.innerHTML = `<div class="lift"></div>` + CREW.map((key) => `<div class="worker" data-worker="${key}"><svg viewBox="-45 -95 90 100">${pet(key)}</svg><span class="note"></span></div>`).join("");
  document.body.appendChild(layer);
  const lift = layer.firstElementChild as HTMLElement;
  const workers = [...layer.querySelectorAll<HTMLElement>(".worker")];
  const at = workers.map((_, i) => ({ x: i % 2 ? window.innerWidth + 60 : -60, y: window.innerHeight - 20 }));
  const said = CREW.map(() => ({ text: "", until: 0 }));
  const doing = CREW.map(() => "");
  const seen = new WeakMap<Job, number>();

  let context: gsap.Context | undefined;
  let current: ReturnType<typeof plan>;
  const born = performance.now();
  let virtual = window.scrollY < 40 ? -INTRO : window.scrollY;
  let lastY = window.scrollY, scrolled = born, stirred = born, party = false;
  let cursor: { x: number; y: number } | undefined;

  const layout = () => {
    context?.revert();
    context = gsap.context(() => { current = plan(); });
    frame();
  };

  const frame = () => {
    const now = performance.now();
    const y = window.scrollY, vh = window.innerHeight, vw = document.documentElement.clientWidth;
    const ratio = gsap.ticker.deltaRatio() || 1; // no value until the clock has ticked once
    const intro = Math.min(0, -INTRO + (INTRO * (now - born)) / INTRO_MS);
    const goalScroll = y + intro * Math.max(0, 1 - y / 200);
    virtual += (goalScroll - virtual) * Math.min(1, 0.18 * ratio);
    if (Math.abs(goalScroll - virtual) < 0.5) virtual = goalScroll;
    if (y !== lastY) scrolled = stirred = now;
    lastY = y;

    current.floors.forEach(({ section, scene, from, to }) => {
      const p = clamp((virtual - from) / (to - from));
      section.querySelector(".card")!.toggleAttribute("data-done", p > 0.99);
      section.toggleAttribute("data-done", p > 0.99);
      const log = section.querySelector(".log")!, line = "> " + scene.log[Math.min(4, Math.floor(p * 5))];
      if (log.textContent !== line) log.textContent = line;
    });

    // Move every piece to where the scroll says, and note what each pet is on.
    const busy = current.crews.map((jobs) => {
      let active: { job: Job; t: number } | undefined;
      for (const job of jobs) {
        const t = clamp((virtual - job.start) / (job.end - job.start));
        if (job.anim.progress() !== t) job.anim.progress(t);
        if (t > 0 && t < 1) active = { job, t };
        const hit = job.hit;
        if (hit && t >= hit.at && (seen.get(job) ?? 1) < hit.at) {
          const r = hit.el.getBoundingClientRect();
          if (r.bottom > 52 && r.top < vh) burst(layer, hit.fx, r.left + r.width / 2, Math.min(vh - 4, r.bottom));
        }
        seen.set(job, t);
      }
      return active;
    });

    // Free pets lend a hand with the nearest job that can use one.
    const helping = CREW.map((): Spot | undefined => undefined);
    busy.forEach((other) => {
      const spot = other?.job.help?.(other.t);
      const free = CREW.findIndex((_, i) => !busy[i] && !helping[i]);
      if (spot && free >= 0) helping[free] = spot;
    });

    const contact = current.floors[current.floors.length - 1];
    const finished = virtual >= contact.to - 2;
    const free = busy.every((b) => !b);
    // Between floors, with nothing to build, the whole crew takes the lift.
    let riding = free && !finished && now - scrolled < 450 && y > 80 && y < document.getElementById("projects")!.offsetTop - vh;
    // The lift stays under whatever is still being read, and rises into the space as it empties.
    let liftY = vh * 0.6;
    if (riding) {
      current.floors.forEach(({ section }) => {
        const card = section.querySelector<HTMLElement>(".card")!;
        const r = card.getBoundingClientRect();
        if (r.bottom > 52 && r.top < vh && card.style.visibility !== "hidden") liftY = Math.max(liftY, r.bottom + 96);
      });
      riding = liftY <= vh - 12; // no room under the text: take the stairs
    }
    lift.toggleAttribute("data-on", riding);
    lift.style.top = `${liftY}px`;

    if (finished && !party) burst(layer, "confetti", vw / 2, vh * 0.45);
    party = finished;

    const small = vw < 560;
    CREW.forEach((key, i) => {
      const work = busy[i];
      const spot = work?.job.spot(work.t) ?? helping[i];
      const pos = at[i];
      const idle = !spot && !riding && !finished;
      // a pet you point at stops to look at you, which also makes it easy to click
      const noticed = idle && cursor !== undefined && Math.hypot(cursor.x - pos.x, cursor.y - (pos.y - 35)) < 90;
      let goal: Spot = spot ?? roam(key, (now - born) / 1000, vw, vh);
      if (noticed) goal = { x: pos.x, y: pos.y, face: cursor!.x > pos.x ? 1 : -1 };
      let hop = 0;
      if (!spot && riding) goal = { x: vw / 2 + (i - 1.5) * Math.min(76, vw * 0.2), y: liftY, face: i < 2 ? 1 : -1 };
      if (!spot && finished) {
        goal = { x: vw / 2 + (i - 1.5) * Math.min(90, vw * 0.21), y: vh - 14, face: i < 2 ? 1 : -1 };
        hop = Math.abs(Math.sin(now / 190 + i * 0.8)) * 22;
      }

      const ease = Math.min(1, 0.2 * ratio);
      const before = pos.x;
      let stepX = (clamp(goal.x, 26, vw - 26) - pos.x) * ease;
      let stepY = (clamp(goal.y, 120, vh - 6) - pos.y) * ease;
      // coming off a job, travel back to the route instead of dashing there
      const far = Math.hypot(stepX, stepY), limit = 7 * ratio;
      if (idle && far > limit) {
        stepX *= limit / far;
        stepY *= limit / far;
      }
      pos.x += stepX;
      pos.y += stepY;
      const walking = Math.hypot(goal.x - pos.x, goal.y - pos.y) > 24 || (idle && !noticed && key === "beaver");
      const face = walking ? Math.sign(goal.x - pos.x) || goal.face : goal.face;
      const cruising = idle && !noticed;
      const lean = cruising && key === "jelly" ? face * 24 : cruising && key === "owl" ? face * 10 : clamp((pos.x - before) * 1.4, -14, 14);
      const crouch = work && work.t < 0.1 ? 1 - Math.sin((work.t / 0.1) * Math.PI) * 0.22 : 1;
      const size = (small ? 0.7 : 1) * (spot || finished ? 1 : 0.85);
      const w = workers[i];
      w.style.transform = `translate(${pos.x}px, ${pos.y - hop}px) scale(${size})`;
      (w.firstElementChild as SVGElement).style.transform = `rotate(${lean}deg) scale(${face * (2 - crouch)}, ${crouch})`;
      w.toggleAttribute("data-walk", walking);
      w.toggleAttribute("data-knock", !!goal.knock && !walking);
      w.toggleAttribute("data-peck", !!goal.peck && !walking);
      w.toggleAttribute("data-fly", (key === "owl" || key === "pecker") && !spot && !riding && !finished && !noticed);
      w.toggleAttribute("data-swim", key === "jelly" && cruising);
      w.querySelector(".pet")!.classList.toggle("working", !!spot);

      // Speech: a clicked pet answers, resting neighbours chat now and then, and sleepers snore.
      doing[i] = work ? `building “${work.job.label}”` : helping[i] ? "lending a hand" : CHAT[key];
      const turn = Math.floor(now / 3500) % 8;
      const chatter = idle && !small && turn === i * 2 && now - stirred > 2500 ? CHAT[key] : "";
      const text = said[i].until > now ? said[i].text : chatter;
      const note = w.lastElementChild as HTMLElement;
      if (note.textContent !== text) note.textContent = text;
      // keep the bubble on screen near the edges
      note.style.marginLeft = `${Math.max(0, 96 - pos.x) - Math.max(0, pos.x - (vw - 96))}px`;
    });
  };

  const ask = (e: Event) => {
    const w = (e.target as Element).closest<HTMLElement>(".worker");
    if (!w) return;
    const i = workers.indexOf(w);
    said[i] = { text: `${NAMES[CREW[i]]}: ${doing[i]}`, until: performance.now() + 2800 };
    stirred = performance.now();
  };
  const point = (e: PointerEvent) => { cursor = { x: e.clientX, y: e.clientY }; stirred = performance.now(); };
  layer.addEventListener("click", ask);
  window.addEventListener("pointermove", point, { passive: true });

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
    window.removeEventListener("pointermove", point);
    context?.revert();
    layer.remove();
    document.querySelectorAll(".card[data-done], .scene[data-done]").forEach((c) => c.removeAttribute("data-done"));
  };
}
