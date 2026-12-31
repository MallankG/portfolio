// Code, then page, one screen at a time. Four agents build each screen as it scrolls in, and it is finished by the time
// it locks in place (a screen already in place at load plays on its own clock): a line of code, then the part itself. Text is typed where the cursor is; cards and pictures are dragged in and dropped into place.
import gsap from "gsap";
import { AGENTS } from "@/lib/agents";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const inOut = (n: number) => (n < 0.5 ? 4 * n * n * n : 1 - Math.pow(-2 * n + 2, 3) / 2);
type Point = { x: number; y: number };
type Task = { part: HTMLElement; line?: HTMLElement; kind: string; at: number; fly: number; work: number; from?: Point; side: number; done?: boolean };
type Screen = { el: HTMLElement; tasks: Task[]; length: number; shown: number; intro: boolean; done: boolean };

/** The fit-to-screen zoom on a part: offsets inside it are in unzoomed pixels. */
const zoomOf = (part: HTMLElement) => Number(part.closest<HTMLElement>(".stage")?.style.zoom) || 1;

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
  const z = zoomOf(task.part);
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
    const lines = Math.max(1, Math.round(r.height / z / lh));
    const p = k * lines, row = Math.floor(p), x = (p - row) * (r.width / z), y0 = row * lh, y1 = (row + 1) * lh;
    el.style.clipPath = `polygon(-4px -4px, calc(100% + 4px) -4px, calc(100% + 4px) ${y0}px, ${x}px ${y0}px, ${x}px ${y1}px, -4px ${y1}px)`;
    at = { x: r.left + x * z, y: r.top + (y0 + lh * 0.55) * z };
  });
  return at;
}

function show(task: Task) {
  const { part, line } = task;
  part.style.cssText = "visibility: visible";
  part.dataset.built = ""; // lets the part play its own flourish
  part.querySelectorAll<HTMLElement>("[data-ch]").forEach((l) => l.removeAttribute("data-off"));
  runs(part).forEach((el) => { if (el !== part) { el.style.clipPath = ""; el.style.visibility = ""; } });
  if (line) line.style.clipPath = "none";
}

/** Where the cursor holds a card while dragging it. */
const grip = (r: DOMRect): Point => ({ x: r.left + Math.min(70, r.width * 0.25), y: r.top + 18 });

/** The way from a to b: an easy arc, along the grid, floating high, or one quick dash. */
function travel(move: string, a: Point, b: Point, u: number, side: number): Point {
  if (move === "grid") { // across, then down
    const x = inOut(clamp(u * 1.8)), y = inOut(clamp(u * 1.8 - 0.8));
    return { x: a.x + (b.x - a.x) * x, y: a.y + (b.y - a.y) * y };
  }
  const k = move === "dash" ? 1 - Math.pow(1 - clamp(u * 1.3), 4) : inOut(u);
  const lift = move === "float" ? Math.sin(u * Math.PI) * 150 : move === "arc" ? Math.sin(k * Math.PI) * 60 : 0;
  const sway = move === "float" ? Math.sin(u * Math.PI * 3) * 24 : move === "arc" ? Math.sin(k * Math.PI) * 40 * side : 0;
  return { x: a.x + (b.x - a.x) * k + sway, y: a.y + (b.y - a.y) * k - lift };
}

/** What each one does while it waits. */
function waiting(move: string, t: number): Point {
  if (move === "arc") return { x: Math.cos(t * 0.7) * 14, y: Math.sin(t * 0.7) * 14 }; // a slow circle
  if (move === "grid") return { x: Math.round(Math.sin(t * 0.9)) * 14, y: Math.round(Math.cos(t * 0.6)) * 24 }; // cell to cell
  if (move === "float") return { x: Math.sin(t * 0.5) * 10, y: Math.sin(t * 0.9) * 60 }; // drifting up and down
  return { x: t % 3.2 < 0.25 ? 18 : 0, y: Math.floor(t / 3.2) % 2 ? 28 : -28 }; // still, then a twitch
}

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
      const work = kind === "title" ? 0.45 : kind === "text" ? Math.min(0.8, Math.max(0.3, chars / 320)) : 0.55;
      const fly = 0.22;
      const who = i % 4;
      const at = free[who];
      free[who] += fly + work + 0.08;
      return { part, line: i === 0 ? lines[0] : lines[i], kind, at, fly, work, side: i % 2 ? 1 : -1 };
    });
    return { el, tasks, length: Math.max(...tasks.map((t) => t.at + t.fly + t.work)) + 0.05, shown: 0, intro: false, done: false };
  });
  root.dataset.live = "";

  const nodes = [...layer.querySelectorAll<HTMLElement>("[data-agent]")];
  const slots = [...layer.querySelectorAll<HTMLElement>("[data-slot]")];
  const carets = [...layer.querySelectorAll<HTMLElement>("[data-caret]")];
  const bots = nodes.map((node, i) => ({
    node, x: i % 2 ? window.innerWidth + 60 : -80, y: window.innerHeight * (0.3 + i * 0.15),
    px: 0, say: AGENTS[i].hello, until: 2.6, label: "", who: AGENTS[i],
  }));
  const mouse = { x: -1, y: -1 };
  const onMouse = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
  window.addEventListener("pointermove", onMouse);

  let time = 0, current: Screen | null = null;
  const nav = () => document.querySelector<HTMLElement>(".bar")?.offsetHeight ?? 0;

  const finish = (screen: Screen) => {
    screen.tasks.forEach((task) => { task.done = true; task.part.removeAttribute("data-held"); show(task); });
    screen.shown = 1;
    screen.done = true;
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

    // the lowest unbuilt screen that has scrolled into view; how far it has come sets how far it is built
    const top = nav();
    let next: Screen | null = null, goal = 0;
    for (const screen of screens) {
      if (screen.done) continue;
      const r = screen.el.getBoundingClientRect();
      if (r.top > vh * 0.96) continue;
      if (r.bottom < top + 40) { finish(screen); continue; }
      if (next) finish(next);
      next = screen;
      goal = clamp((vh * 0.96 - r.top) / (vh * 0.96 - top - 6));
    }
    current = next ?? current;
    const running = next;
    if (running) {
      if (running.intro) running.shown = clamp(running.shown + dt / running.length);
      else if (goal > running.shown) running.shown = Math.min(goal, running.shown + (goal - running.shown) * (1 - Math.pow(1e-6, dt)) + dt * 0.02);
      if (goal >= 1 && running.shown > 0.995) running.shown = 1;
    }
    const clock = running ? running.shown * running.length : 0;

    const statuses = current?.el.querySelectorAll<HTMLElement>("[data-status]");
    bots.forEach((bot, i) => {
      let task: Task | null = null;
      for (let k = i; running && k < running.tasks.length; k += 4) {
        const t = running.tasks[k];
        if (t.done || clock < t.at) continue;
        if (clock < t.at + t.fly + t.work - 1e-6 && running.shown < 1) { task = t; task.from ??= { x: bot.x, y: bot.y }; break; }
        t.done = true;
        t.part.removeAttribute("data-held");
        show(t);
        if (t.kind === "box" || t.kind === "media") settle(t.part);
        ripple(bot.node);
        bot.say = bot.who.remarks[Math.floor(Math.random() * bot.who.remarks.length)];
        bot.until = time + 0.8;
      }
      let target: Point | null = null, label = "", caret: Point | null = null, slot: DOMRect | null = null, lean = 0;

      if (task) {
        const t = clock - task.at;
        const carry = task.kind === "box" || task.kind === "media";
        if (task.line) task.line.style.clipPath = `inset(0 ${(1 - clamp(t / (task.fly + 0.15))) * 100}% 0 0)`;
        task.part.style.transform = "";
        const rect = task.part.getBoundingClientRect(); // its real place, read with no offset
        // cards come in from the side or from below, far enough to be seen travelling
        const off = task.kind === "media" ? { x: vw * 0.32, y: 40 } : { x: task.side * vw * 0.2, y: 50 };
        const home = carry ? grip(rect) : { x: rect.left, y: rect.top + Math.min(30, rect.height / 2) };
        const pickup = carry ? { x: Math.min(vw - 40, Math.max(10, home.x + off.x)), y: Math.min(vh - 30, home.y + off.y) } : home;

        if (t < task.fly) {
          const u = clamp(t / task.fly);
          target = travel(bot.who.move, task.from!, pickup, u, task.side);
          label = bot.who.says.come;
        } else {
          const k = clamp((t - task.fly) / task.work);
          if (carry) {
            const e = inOut(k), bow = Math.sin(k * Math.PI) * 60;
            target = { x: pickup.x + (home.x - pickup.x) * e, y: pickup.y + (home.y - pickup.y) * e - bow };
            lean = (1 - e) * 4 * task.side;
            Object.assign(task.part.style, {
              visibility: "visible", position: "relative", zIndex: "5", opacity: String(clamp(k * 4)),
              transform: `translate(${(target.x - home.x) / zoomOf(task.part)}px, ${(target.y - home.y) / zoomOf(task.part)}px) rotate(${lean}deg) scale(${0.94 + 0.06 * e})`,
            });
            task.part.setAttribute("data-held", "");
            slot = rect;
            label = bot.who.says.drag;
            if (bot.who.move === "float") { // hangs a little and sways before it lands
              target.y -= Math.sin(k * Math.PI) * 34;
              lean += Math.sin(k * Math.PI * 3) * 3 * (1 - k);
              task.part.style.transform += ` translateY(${-Math.sin(k * Math.PI) * 34}px) rotate(${Math.sin(k * Math.PI * 3) * 2 * (1 - k)}deg)`;
            }
            if (bot.who.move === "grid") lean = 0;
          } else {
            const p = type(task, k);
            target = { x: p.x + 8, y: p.y + 10 + Math.sin(time * (bot.who.move === "dash" ? 60 : 34)) * (bot.who.move === "float" ? 3 : 1.6) }; // the small shake of typing
            caret = p;
            label = bot.who.says.type;
          }
        }
      }

      if (target) {
        bot.x = target.x;
        bot.y = target.y;
      } else {
        // idle: wait at the margin, look around, and lean towards the visitor's pointer
        const hx = i < 2 ? 14 + i * 10 : vw - 46 - (i - 2) * 10, hy = vh * (0.3 + 0.19 * i);
        const lx = mouse.x < 0 ? 0 : (mouse.x - hx) * 0.035, ly = mouse.y < 0 ? 0 : (mouse.y - hy) * 0.06;
        const rest = waiting(bot.who.move, time);
        const goal = { x: hx + lx + rest.x, y: hy + ly + rest.y };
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
        if (label === bot.who.says.drag) ripple(bot.node);
        bot.node.querySelector("em")!.textContent = label;
        if (statuses?.[i]) statuses[i].textContent = label && task ? label : "ready";
        bot.label = label;
      }
      carets[i].style.display = caret ? "block" : "none";
      if (caret) carets[i].style.transform = `translate(${caret.x + 1}px, ${caret.y - 10}px)`;
      slots[i].style.display = slot ? "block" : "none";
      if (slot) Object.assign(slots[i].style, { transform: `translate(${slot.left}px, ${slot.top}px)`, width: `${slot.width}px`, height: `${slot.height}px` });
    });

    if (running && running.tasks.every((t) => t.done)) running.done = true;
  };
  screens.forEach((screen) => {
    const r = screen.el.getBoundingClientRect();
    screen.intro = r.top <= nav() + 8 && r.bottom > window.innerHeight * 0.6; // already in place: nothing to scroll in
    if (!screen.intro && r.bottom <= nav() + 8) finish(screen);
  });
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    window.removeEventListener("pointermove", onMouse);
    delete root.dataset.live;
    screens.forEach((s) => s.tasks.forEach((task) => { show(task); task.part.removeAttribute("data-held"); task.part.style.cssText = ""; if (task.line) task.line.style.clipPath = ""; }));
    [...slots, ...carets].forEach((el) => (el.style.display = "none"));
  };
}
