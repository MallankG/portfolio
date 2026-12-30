// Code, then page. Every part of a section has one line of code. As the section scrolls in, an agent types the line,
// drags out a frame for the part, then fills it. Four agents, always the same four; a free one waits in the margin.
import gsap from "gsap";

export const AGENTS = [
  { name: "Claude", colour: "#c65f36" },
  { name: "GPT", colour: "#1f7a62" },
  { name: "Antigravity", colour: "#4a63d8" },
  { name: "Cursor", colour: "#6d6f77" },
];

const TYPED = 0.3; // share of a step spent writing the line
const DRAWN = 0.52; // by here the frame is dragged out; the rest fills it
const SPAN = 0.46; // each step's share of its section, so two or three are under way at once
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const out = (n: number) => 1 - Math.pow(1 - n, 3);

type Step = { line: HTMLElement; part: HTMLElement; items: HTMLElement[]; agent: number; from: number; kind: string; finished: boolean };
type Block = { el: HTMLElement; steps: Step[]; done: number; written: number };
type Job = { x: number; y: number; frame?: { x: number; y: number; w: number; h: number }; phase: "writing" | "drawing" | "filling"; key: string; weight: number };

/** The pieces of a part that arrive one after another: letters of a title, lines of a card. */
function pieces(part: HTMLElement) {
  const all = [...part.querySelectorAll<HTMLElement>("[data-ch], h3, p, li, details, dl > div")];
  const top = all.filter((el) => !all.some((o) => o !== el && o.contains(el)));
  return top.length ? top : [...part.children] as HTMLElement[];
}

function fill(step: Step, f: number) {
  const { part, items, kind } = step;
  part.style.visibility = f > 0 ? "visible" : "hidden";
  if (kind === "media") {
    const fig = (part.firstElementChild ?? part) as HTMLElement;
    fig.style.clipPath = f < 1 ? `inset(0 0 ${(1 - f) * 100}% 0)` : "";
    fig.style.setProperty("--scan", f > 0 && f < 1 ? `${f * 100}%` : "-10%");
    fig.style.setProperty("--zoom", String(1 + 0.08 * (1 - f)));
    return;
  }
  const letters = items[0]?.hasAttribute("data-ch");
  const lag = letters ? 4 : 1.2; // how many pieces are moving at once
  items.forEach((el, i) => {
    const k = out(clamp((f * (items.length + lag) - i) / (lag + 0.001)));
    const rest = k >= 0.999;
    el.style.opacity = rest ? "" : String(k);
    el.style.transform = rest ? "" : `translateY(${(1 - k) * (letters ? 0.32 : 0.9)}em)`;
    el.style.filter = rest ? "" : `blur(${(1 - k) * (letters ? 12 : 6)}px)`;
  });
}

export function startBuild(layer: HTMLElement) {
  const root = document.documentElement;
  (window as unknown as { __built?: boolean }).__built = true;
  const born = performance.now();
  let turn = 0;
  const blocks: Block[] = [...document.querySelectorAll<HTMLElement>("[data-build]")].map((el) => {
    const lines = [...el.querySelectorAll<HTMLElement>("[data-line]")];
    const parts = [...el.querySelectorAll<HTMLElement>("[data-part]")];
    const steps = parts.map((part, i) => ({
      line: lines[i], part, items: pieces(part), agent: turn++ % AGENTS.length, kind: part.dataset.part || "text", finished: false,
      from: parts.length > 1 ? (i * (1 - SPAN)) / (parts.length - 1) : 0,
    }));
    // whatever is already behind the visitor stays built
    return { el, steps, done: el.getBoundingClientRect().bottom < 0 ? 1 : 0, written: -1 };
  });
  root.dataset.live = "";

  const cursors = [...layer.querySelectorAll<HTMLElement>("[data-agent]")];
  const frames = [...layer.querySelectorAll<HTMLElement>("[data-frame]")];
  const busy = AGENTS.map(() => "");
  gsap.set(cursors, { x: (i) => window.innerWidth * (0.2 + i * 0.2), y: window.innerHeight * 0.85 });
  const move = cursors.map((c) => ({
    x: gsap.quickTo(c, "x", { duration: 0.42, ease: "power3" }),
    y: gsap.quickTo(c, "y", { duration: 0.55, ease: "power2" }), // the two axes differ, so paths curve
    tilt: gsap.quickTo(c.querySelector("svg"), "rotation", { duration: 0.3 }),
  }));

  const click = (i: number) => {
    cursors[i].querySelector("u")!.animate([{ transform: "scale(.2)", opacity: 1 }, { transform: "scale(1.7)", opacity: 0 }], { duration: 480, easing: "ease-out" });
    cursors[i].querySelector("svg")!.animate([{ scale: "1" }, { scale: ".72" }, { scale: "1" }], { duration: 260 });
  };

  const paint = (block: Block, p: number, seen: boolean) => {
    block.steps.forEach((step) => {
      const t = clamp((p - step.from) / SPAN + 1e-6); // the last step must reach 1 despite rounding
      const typed = clamp(t / TYPED);
      step.line.style.clipPath = typed === 1 ? "none" : `inset(0 ${(1 - typed) * 100}% 0 0)`;
      fill(step, clamp((t - DRAWN) / (1 - DRAWN)));
      if (t === 1 && !step.finished && seen) {
        // the finished part settles: a ring in the agent's colour lets go of it
        step.part.animate(
          [{ outline: `1.5px solid ${AGENTS[step.agent].colour}`, outlineOffset: "4px" }, { outline: "1.5px solid transparent", outlineOffset: "16px" }],
          { duration: 600, easing: "ease-out" },
        );
      }
      step.finished = t === 1;
    });
  };

  const tick = () => {
    const vh = window.innerHeight, vw = window.innerWidth;
    const atEnd = window.scrollY + vh >= root.scrollHeight - 4;
    const time = (performance.now() - born) / 1000;
    const rate = gsap.ticker.deltaRatio() || 1;
    const jobs: (Job | undefined)[] = AGENTS.map(() => undefined);

    blocks.forEach((block, b) => {
      const box = block.el.getBoundingClientRect();
      const seen = box.top < vh && box.bottom > 0;
      let want = atEnd && seen ? 1 : clamp((vh * 0.92 - box.top) / (vh * 0.75));
      // the opening section is on screen already, so it builds by the clock
      if (b === 0) want = box.bottom < vh * 0.3 ? 1 : Math.max(want, clamp((time - 0.3) / 4.2));
      if (box.bottom < 0) block.done = 1;
      // never faster than about a second a section, so the work can be watched even after a jump
      else if (want > block.done) block.done = Math.min(want, block.done + Math.min(Math.max((want - block.done) * 0.12, 0.004), 0.015) * rate);
      const p = block.done;
      if (p !== block.written) { paint(block, p, seen); block.written = p; }
      if (p <= 0 || p >= 1 || !seen) return;

      block.steps.forEach((step, s) => {
        const t = (p - step.from) / SPAN;
        if (t <= 0 || t >= 1) return;
        const weight = b + step.from;
        if (jobs[step.agent] && jobs[step.agent]!.weight > weight) return;
        const key = `${b}.${s}`;
        if (t < TYPED) {
          const r = step.line.getBoundingClientRect();
          jobs[step.agent] = { x: r.left + r.width * (t / TYPED), y: r.top + r.height * 0.6, phase: "writing", key, weight };
          return;
        }
        const r = step.part.getBoundingClientRect();
        if (t < DRAWN) {
          const d = out((t - TYPED) / (DRAWN - TYPED));
          jobs[step.agent] = { x: r.left + r.width * d, y: r.top + r.height * d, frame: { x: r.left, y: r.top, w: r.width * d, h: r.height * d }, phase: "drawing", key, weight };
          return;
        }
        const f = (t - DRAWN) / (1 - DRAWN);
        const media = step.kind === "media";
        jobs[step.agent] = {
          x: r.left + r.width * (media ? 0.5 + 0.42 * Math.sin(f * Math.PI * 3) : out(f)),
          y: r.top + r.height * (media ? f : 0.7),
          frame: { x: r.left, y: r.top, w: r.width, h: r.height }, phase: "filling", key, weight,
        };
      });
    });

    AGENTS.forEach((_, i) => {
      const job = jobs[i];
      const x = job?.x ?? (i % 2 ? vw - 32 : 12) + Math.sin(time * (0.23 + i * 0.05) + i * 2) * 4;
      const y = job?.y ?? vh * (0.24 + 0.17 * i) + Math.cos(time * (0.31 + i * 0.04) + i) * vh * 0.09;
      const cx = Math.min(job ? vw - 120 : vw - 26, Math.max(4, x));
      move[i].tilt(Math.max(-22, Math.min(22, (cx - (gsap.getProperty(cursors[i], "x") as number)) * 0.09)));
      move[i].x(cx);
      move[i].y(Math.min(vh - 44, Math.max(4, y)));
      cursors[i].toggleAttribute("data-busy", !!job);

      const now = job ? `${job.key}.${job.phase}` : "";
      if (now !== busy[i]) {
        if (job && job.phase !== "writing") click(i);
        cursors[i].querySelector("em")!.textContent = job ? job.phase : "";
        busy[i] = now;
      }
      const f = job?.frame;
      frames[i].style.display = f ? "block" : "none";
      if (f) {
        Object.assign(frames[i].style, { transform: `translate(${f.x - 6}px, ${f.y - 6}px)`, width: `${f.w + 12}px`, height: `${f.h + 12}px` });
        frames[i].querySelector("b")!.textContent = `${Math.round(f.w)} × ${Math.round(f.h)}`;
      }
    });
  };
  gsap.ticker.add(tick);
  tick();

  return () => {
    gsap.ticker.remove(tick);
    gsap.killTweensOf(cursors);
    delete root.dataset.live;
    blocks.forEach((block) => block.steps.forEach((step) => {
      step.line.style.clipPath = "";
      fill(step, 1);
      step.part.style.visibility = "";
    }));
    frames.forEach((f) => (f.style.display = "none"));
  };
}
