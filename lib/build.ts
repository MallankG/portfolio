// Code, then page. Each block has one line of code per part of the page. As the block scrolls into view an agent
// types the line, then draws that part. Four agents, always the same four; a free one drifts until it is needed.
import gsap from "gsap";

export const AGENTS = [
  { name: "Claude", colour: "#c65f36" },
  { name: "GPT", colour: "#1f7a62" },
  { name: "Antigravity", colour: "#4a63d8" },
  { name: "Cursor", colour: "#6d6f77" },
];

const TYPING = 0.45; // share of a step spent writing the line; the rest renders the part
const SPAN = 0.42; // each step's share of its block, so two or three are under way at once
const clamp = (n: number) => Math.min(1, Math.max(0, n));

type Step = { line: HTMLElement; part: HTMLElement; agent: number; from: number; kind: string };
type Block = { el: HTMLElement; steps: Step[]; done: number; written: number };
type Job = { x: number; y: number; frame?: DOMRect; weight: number };

export function startBuild(layer: HTMLElement) {
  const root = document.documentElement;
  const born = performance.now();
  let turn = 0;
  const blocks: Block[] = [...document.querySelectorAll<HTMLElement>("[data-build]")].map((el) => {
    const lines = [...el.querySelectorAll<HTMLElement>("[data-line]")];
    const parts = [...el.querySelectorAll<HTMLElement>("[data-part]")];
    const steps = parts.map((part, i) => ({
      line: lines[i], part, agent: turn++ % AGENTS.length, kind: part.dataset.part || "text",
      from: parts.length > 1 ? (i * (1 - SPAN)) / (parts.length - 1) : 0,
    }));
    // whatever is already behind the visitor stays built
    return { el, steps, done: el.getBoundingClientRect().bottom < 0 ? 1 : 0, written: -1 };
  });
  root.dataset.live = "";

  const cursors = [...layer.querySelectorAll<HTMLElement>("[data-agent]")];
  const frames = [...layer.querySelectorAll<HTMLElement>("[data-frame]")];
  gsap.set(cursors, { x: (i) => window.innerWidth * (0.2 + i * 0.2), y: window.innerHeight * 0.8 });
  const move = cursors.map((c) => ({ x: gsap.quickTo(c, "x", { duration: 0.45, ease: "power3" }), y: gsap.quickTo(c, "y", { duration: 0.45, ease: "power3" }) }));

  const paint = (block: Block, p: number) => {
    block.steps.forEach(({ line, part, from, kind }) => {
      const t = clamp((p - from) / SPAN + 1e-6); // the last step must reach 1 despite rounding
      const typed = clamp(t / TYPING);
      const drawn = clamp((t - TYPING) / (1 - TYPING));
      line.style.clipPath = typed === 1 ? "none" : `inset(0 ${(1 - typed) * 100}% 0 0)`;
      part.style.clipPath = drawn === 1 ? "none" : kind === "text" ? `inset(-4% ${(1 - drawn) * 100}% -4% -4%)` : `inset(-2% -2% ${(1 - drawn) * 100}% -2%)`;
    });
  };

  const tick = () => {
    const vh = window.innerHeight, vw = window.innerWidth;
    const atEnd = window.scrollY + vh >= root.scrollHeight - 4;
    const time = (performance.now() - born) / 1000;
    const ease = 1 - Math.pow(0.82, gsap.ticker.deltaRatio() || 1);
    const jobs: (Job | undefined)[] = AGENTS.map(() => undefined);

    blocks.forEach((block, b) => {
      const box = block.el.getBoundingClientRect();
      let want = atEnd && box.top < vh ? 1 : clamp((vh * 0.94 - box.top) / (vh * 0.66));
      // the opening block is on screen already, so it builds by the clock
      if (b === 0) want = box.bottom < vh * 0.3 ? 1 : clamp((time - 0.3) / 3.6);
      if (want > block.done) block.done = Math.min(want, block.done + Math.max((want - block.done) * ease, 0.004));
      const p = block.done;
      if (p !== block.written) { paint(block, p); block.written = p; }
      if (p <= 0 || p >= 1 || box.bottom < 0 || box.top > vh) return;

      block.steps.forEach(({ line, part, agent, from, kind }) => {
        const t = (p - from) / SPAN;
        if (t <= 0 || t >= 1) return;
        const weight = b + from;
        if (jobs[agent] && jobs[agent]!.weight > weight) return;
        if (t < TYPING) {
          const r = line.getBoundingClientRect();
          jobs[agent] = { x: r.left + r.width * (t / TYPING), y: r.top + r.height * 0.6, weight };
        } else {
          const r = part.getBoundingClientRect();
          const d = (t - TYPING) / (1 - TYPING);
          jobs[agent] = kind === "text"
            ? { x: r.left + r.width * d, y: r.top + r.height * 0.6, frame: r, weight }
            : { x: r.left + r.width * (0.2 + 0.6 * d), y: r.top + r.height * d, frame: r, weight };
        }
      });
    });

    AGENTS.forEach((_, i) => {
      const job = jobs[i];
      // free agents keep wandering the margins, each on its own slow loop
      const x = job?.x ?? (i % 2 ? vw - 32 : 12) + Math.sin(time * (0.23 + i * 0.05) + i * 2) * 4;
      const y = job?.y ?? vh * (0.24 + 0.17 * i) + Math.cos(time * (0.31 + i * 0.04) + i) * vh * 0.09;
      move[i].x(Math.min(job ? vw - 100 : vw - 26, Math.max(4, x)));
      move[i].y(Math.min(vh - 44, Math.max(4, y)));
      cursors[i].toggleAttribute("data-busy", !!job);
      const f = job?.frame;
      frames[i].style.display = f ? "block" : "none";
      if (f) Object.assign(frames[i].style, { transform: `translate(${f.left - 6}px, ${f.top - 6}px)`, width: `${f.width + 12}px`, height: `${f.height + 12}px` });
    });
  };
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    gsap.killTweensOf(cursors);
    delete root.dataset.live;
    blocks.forEach((block) => block.steps.forEach(({ line, part }) => { line.style.clipPath = part.style.clipPath = ""; }));
    frames.forEach((f) => (f.style.display = "none"));
  };
}
