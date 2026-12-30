// Code, then page, one screen at a time. When the scroll settles on a screen, four agents build it: a line of code,
// then the part itself. Text is typed where the cursor is; cards and pictures are dragged in and dropped into place.
import gsap from "gsap";

export const AGENTS = [
  { name: "Claude", colour: "#c65f36" },
  { name: "GPT", colour: "#1f7a62" },
  { name: "Antigravity", colour: "#4a63d8" },
  { name: "Cursor", colour: "#6d6f77" },
];
const REMARKS = ["done", "that fits", "looks right", "next", "nice", "aligned"];

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const inOut = (n: number) => (n < 0.5 ? 4 * n * n * n : 1 - Math.pow(-2 * n + 2, 3) / 2);
type Point = { x: number; y: number };
type Task = { part: HTMLElement; line?: HTMLElement; kind: string; at: number; fly: number; work: number; from?: Point; side: number };
type Screen = { el: HTMLElement; tasks: Task[]; state: "todo" | "running" | "done"; clock: number };

/** Text elements of a part in reading order, without nesting. */
function runs(part: HTMLElement) {
  const all = [...part.querySelectorAll<HTMLElement>("h3, h4, p, li, dt, dd, figcaption")];
  const top = all.filter((el) => !all.some((o) => o !== el && o.contains(el)));
  return top.length ? top : [part];
}

/** Show the first `f` of a part's text, line by line, and say where the typing point is. */
function type(task: Task, f: number): Point {
  const letters = [...task.part.querySelectorAll<HTMLElement>("[data-ch]")];
  const box = task.part.getBoundingClientRect();
  task.part.style.visibility = f > 0 ? "visible" : "hidden";
  if (letters.length) {
    const n = Math.floor(f * letters.length + 1e-6);
    letters.forEach((l, i) => l.toggleAttribute("data-off", i >= n));
    const last = letters[Math.max(0, n - 1)].getBoundingClientRect();
    return { x: n ? last.right : last.left, y: last.top + last.height * 0.62 };
  }
  const els = runs(task.part);
  const total = els.reduce((sum, el) => sum + (el.textContent?.length || 1), 0);
  let before = 0, at: Point = { x: box.left, y: box.top + 14 };
  els.forEach((el) => {
    const len = el.textContent?.length || 1;
    const k = clamp((f * total - before) / len);
    before += len;
    el.style.visibility = k > 0 ? "" : "hidden";
    if (k <= 0 || k >= 1) { el.style.clipPath = ""; if (k >= 1) { const r = el.getBoundingClientRect(); at = { x: r.right - 8, y: r.bottom - 10 }; } return; }
    const r = el.getBoundingClientRect();
    const lh = parseFloat(getComputedStyle(el).lineHeight) || 24;
    const lines = Math.max(1, Math.round(r.height / lh));
    const p = k * lines, row = Math.floor(p), x = (p - row) * r.width, y0 = row * lh, y1 = (row + 1) * lh;
    el.style.clipPath = `polygon(-4px -4px, calc(100% + 4px) -4px, calc(100% + 4px) ${y0}px, ${x}px ${y0}px, ${x}px ${y1}px, -4px ${y1}px)`;
    at = { x: r.left + x, y: r.top + y0 + lh * 0.55 };
  });
  return at;
}

function show(task: Task) {
  const { part, line } = task;
  part.style.cssText = "visibility: visible";
  part.querySelectorAll<HTMLElement>("[data-ch]").forEach((l) => l.removeAttribute("data-off"));
  runs(part).forEach((el) => { if (el !== part) { el.style.clipPath = ""; el.style.visibility = ""; } });
  if (line) line.style.clipPath = "none";
}

/** Where the cursor holds a card while dragging it. */
const grip = (r: DOMRect): Point => ({ x: r.left + Math.min(70, r.width * 0.25), y: r.top + 18 });

export function startBuild(layer: HTMLElement) {
  const root = document.documentElement;
  (window as unknown as { __built?: boolean }).__built = true;
  const screens: Screen[] = [...document.querySelectorAll<HTMLElement>("[data-build]")].map((el) => {
    const lines = [...el.querySelectorAll<HTMLElement>("[data-line]")];
    const [title, ...parts] = [...el.querySelectorAll<HTMLElement>("[data-part]")];
    const free = [0.15, 0.55, 0.75, 0.95]; // when each agent can start: the title goes first
    const tasks = [title, ...parts].map((part, i): Task => {
      const kind = part.dataset.part || "text";
      const chars = part.textContent?.length || 1;
      const work = kind === "title" ? 0.6 : kind === "text" ? Math.min(1, Math.max(0.35, chars / 260)) : 0.7;
      const fly = 0.28;
      const who = i % 4;
      const at = free[who];
      free[who] += fly + work + 0.08;
      return { part, line: i === 0 ? lines[0] : lines[i], kind, at, fly, work, side: i % 2 ? 1 : -1 };
    });
    return { el, tasks, state: "todo", clock: 0 };
  });
  root.dataset.live = "";

  const nodes = [...layer.querySelectorAll<HTMLElement>("[data-agent]")];
  const slots = [...layer.querySelectorAll<HTMLElement>("[data-slot]")];
  const carets = [...layer.querySelectorAll<HTMLElement>("[data-caret]")];
  const bots = nodes.map((node, i) => ({
    node, x: i % 2 ? window.innerWidth + 60 : -80, y: window.innerHeight * (0.3 + i * 0.15),
    px: 0, task: null as Task | null, queue: [] as Task[], say: "", until: 0, label: "",
  }));
  const mouse = { x: -1, y: -1 };
  const onMouse = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
  window.addEventListener("pointermove", onMouse);

  let lastY = NaN, still = 0, time = 0, current: Screen | null = null;

  const finish = (screen: Screen) => {
    screen.tasks.forEach(show);
    screen.state = "done";
    bots.forEach((b) => { b.queue = []; b.task = null; });
  };

  const start = (screen: Screen) => {
    if (current && current.state === "running") finish(current);
    current = screen;
    screen.state = "running";
    screen.clock = 0;
    bots.forEach((b, i) => { b.queue = screen.tasks.filter((_, k) => k % 4 === i); b.task = null; });
  };

  const settle = (part: HTMLElement) => {
    part.animate([{ scale: "1.035 0.97" }, { scale: "0.99 1.012" }, { scale: "1" }], { duration: 360, easing: "ease-out" });
  };
  const ripple = (node: HTMLElement) => {
    node.querySelector("u")!.animate([{ transform: "scale(.2)", opacity: 1 }, { transform: "scale(1.8)", opacity: 0 }], { duration: 450, easing: "ease-out" });
    node.querySelector("svg")!.animate([{ scale: "1" }, { scale: ".7" }, { scale: "1" }], { duration: 240 });
  };

  const tick = () => {
    const dt = Math.min(0.05, gsap.ticker.deltaRatio() / 60);
    time += dt;
    const vw = window.innerWidth, vh = window.innerHeight;
    still = Math.abs(window.scrollY - lastY) < 1 ? still + dt : 0;
    lastY = window.scrollY;

    // the screen the visitor is on, and whether the scroll has locked there
    for (const screen of screens) {
      const r = screen.el.getBoundingClientRect();
      if (screen.state === "todo" && still > 0.09 && r.top < vh * 0.4 && r.bottom > vh * 0.55) start(screen);
      if (screen.state === "running" && (r.bottom < vh * 0.25 || r.top > vh * 0.75)) finish(screen);
    }
    const running = current?.state === "running" ? current : null;
    if (running) running.clock += dt;

    const statuses = current?.el.querySelectorAll<HTMLElement>("[data-status]");
    bots.forEach((bot, i) => {
      if (running && !bot.task && bot.queue.length && running.clock >= bot.queue[0].at) {
        bot.task = bot.queue.shift()!;
        bot.task.from = { x: bot.x, y: bot.y };
      }
      const task = bot.task;
      let target: Point | null = null, label = "", caret: Point | null = null, slot: DOMRect | null = null, lean = 0;

      if (running && task) {
        const t = running.clock - task.at;
        const carry = task.kind === "box" || task.kind === "media";
        if (task.line) task.line.style.clipPath = `inset(0 ${(1 - clamp(t / (task.fly + 0.15))) * 100}% 0 0)`;
        task.part.style.transform = "";
        const rect = task.part.getBoundingClientRect(); // its real place, read with no offset
        // cards come in from the side or from below, far enough to be seen travelling
        const off = task.kind === "media" ? { x: vw * 0.32, y: 70 } : { x: task.side * vw * 0.14, y: vh * 0.3 };
        const home = carry ? grip(rect) : { x: rect.left, y: rect.top + Math.min(30, rect.height / 2) };
        const pickup = carry ? { x: Math.min(vw - 40, Math.max(10, home.x + off.x)), y: Math.min(vh - 30, home.y + off.y) } : home;

        if (t < task.fly) {
          const k = inOut(clamp(t / task.fly)), from = task.from!;
          const arc = Math.sin(k * Math.PI) * 70 * task.side;
          target = { x: from.x + (pickup.x - from.x) * k + arc * 0.4, y: from.y + (pickup.y - from.y) * k - Math.abs(arc) };
          label = "coming";
        } else if (t < task.fly + task.work) {
          const k = clamp((t - task.fly) / task.work);
          if (carry) {
            const e = inOut(k), bow = Math.sin(k * Math.PI) * 60;
            target = { x: pickup.x + (home.x - pickup.x) * e, y: pickup.y + (home.y - pickup.y) * e - bow };
            lean = (1 - e) * 4 * task.side;
            Object.assign(task.part.style, {
              visibility: "visible", position: "relative", zIndex: "5", opacity: String(clamp(k * 4)),
              transform: `translate(${target.x - home.x}px, ${target.y - home.y}px) rotate(${lean}deg) scale(${0.94 + 0.06 * e})`,
            });
            task.part.setAttribute("data-held", "");
            slot = rect;
            label = "dragging";
          } else {
            const p = type(task, k);
            target = { x: p.x + 8, y: p.y + 10 + Math.sin(time * 38) * 1.6 }; // the small shake of typing
            caret = p;
            label = "typing";
          }
        } else {
          task.part.removeAttribute("data-held");
          show(task);
          if (task.kind === "box" || task.kind === "media") settle(task.part);
          ripple(bot.node);
          bot.task = null;
          if (!bot.queue.length || Math.random() < 0.3) { bot.say = REMARKS[Math.floor(Math.random() * REMARKS.length)]; bot.until = time + 0.9; }
        }
      }

      if (target) {
        bot.x = target.x;
        bot.y = target.y;
      } else {
        // idle: wait at the margin, look around, and lean towards the visitor's pointer
        const hx = i < 2 ? 14 + i * 10 : vw - 46 - (i - 2) * 10, hy = vh * (0.3 + 0.19 * i);
        const lx = mouse.x < 0 ? 0 : (mouse.x - hx) * 0.035, ly = mouse.y < 0 ? 0 : (mouse.y - hy) * 0.06;
        const goal = { x: hx + lx + Math.sin(time * (0.7 + i * 0.13) + i) * 9, y: hy + ly + Math.cos(time * (0.55 + i * 0.17) + i * 2) * 34 };
        const k = 1 - Math.pow(0.02, dt);
        bot.x += (goal.x - bot.x) * k;
        bot.y += (goal.y - bot.y) * k;
        if (time < bot.until) label = bot.say;
      }

      const x = Math.min(vw - 24, Math.max(2, bot.x)), y = Math.min(vh - 34, Math.max(2, bot.y));
      const tilt = Math.max(-25, Math.min(25, (x - bot.px) * 1.6 + lean * 2));
      bot.px = x;
      bot.node.style.transform = `translate(${x}px, ${y}px)`;
      bot.node.querySelector("svg")!.style.transform = `rotate(${tilt}deg)`;
      bot.node.toggleAttribute("data-busy", !!label);
      bot.node.toggleAttribute("data-flip", x > vw - 170);
      if (label !== bot.label) {
        if (label === "dragging") ripple(bot.node);
        bot.node.querySelector("em")!.textContent = label;
        if (statuses?.[i]) statuses[i].textContent = label && task ? label : "ready";
        bot.label = label;
      }
      carets[i].style.display = caret ? "block" : "none";
      if (caret) carets[i].style.transform = `translate(${caret.x + 1}px, ${caret.y - 10}px)`;
      slots[i].style.display = slot ? "block" : "none";
      if (slot) Object.assign(slots[i].style, { transform: `translate(${slot.left}px, ${slot.top}px)`, width: `${slot.width}px`, height: `${slot.height}px` });
    });

    if (running && !bots.some((b) => b.task || b.queue.length)) running.state = "done";
  };
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    window.removeEventListener("pointermove", onMouse);
    delete root.dataset.live;
    screens.forEach((s) => s.tasks.forEach((task) => { show(task); task.part.removeAttribute("data-held"); task.part.style.cssText = ""; if (task.line) task.line.style.clipPath = ""; }));
    [...slots, ...carets].forEach((el) => (el.style.display = "none"));
  };
}
