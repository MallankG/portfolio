// Each floor: a drawing made of pieces that land between two scroll points, plus where the pets stand.
import { pet } from "./crew";
import { LINKS } from "./profile";
import type { Pet } from "./projects";

type Key = [p: number, x: number, y: number, facing: 1 | -1];
export type Scene = { id: string; alt: string; title: string; text: string; chips: string[]; links?: [string, string][]; art: string; moves: Record<Pet, Key[]>; log: string[] };

const INK = "#14213d", YELLOW = "#f2b134", BLUE = "#bfe3ff", PEACH = "#ffd7c2", LILAC = "#d9d0ff", GREEN = "#c9f0cf", STEEL = "#56657f";
const piece = (a: number, b: number, dx: number, dy: number, r: number, x: number, y: number, inner: string) =>
  `<g transform="translate(${x} ${y})"><g class="p" data-a="${a}" data-b="${b}" data-dx="${dx}" data-dy="${dy}" data-r="${r}">${inner}</g></g>`;
const txt = (t: string, x: number, y: number, s: number, c = INK) => `<text class="svgt" x="${x}" y="${y}" font-size="${s}" fill="${c}">${t}</text>`;
const box = (label: string, fill: string, w = 150, h = 72, s = 30) =>
  `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${INK}" stroke-width="3"/>${txt(label, 0, s / 3, s)}`;
const wire = (a: number, b: number, d: string, c = YELLOW) =>
  `<path class="w" data-a="${a}" data-b="${b}" d="${d}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/>`;
const dot = (r: number, fill: string) => `<circle r="${r}" fill="${fill}" stroke="${INK}" stroke-width="3"/>`;
const tick = `${dot(30, "#2f9e5b")}<path d="M-13 0l9 10 17 -19" fill="none" stroke="#fff" stroke-width="7"/>`;
const ground = '<line class="ground" x1="10" y1="400" x2="790" y2="400"/>';

// The default crew routine; floors override what they need.
const crew = (o: Partial<Record<Pet, Key[]>> = {}): Record<Pet, Key[]> => ({
  owl: [[0, 60, 400, 1], [1, 80, 400, 1]],
  beaver: [[0, 850, 400, -1], [0.3, 690, 400, -1], [1, 690, 400, -1]],
  pecker: [[0, 860, 300, -1], [0.5, 720, 220, -1], [1, 745, 400, -1]],
  jelly: [[0, -60, 220, 1], [0.4, 100, 200, 1], [1, 130, 240, 1]],
  ...o,
});

const nameArt = () => {
  let s = ground;
  (["MALLANK", "GOGRI"] as const).forEach((w, row) => {
    const x0 = 400 - (w.length * 76) / 2, y = row ? 180 : 70;
    [...w].forEach((ch, i) => {
      const x = x0 + i * 76, a = 0.04 + (row * 7 + i) * 0.052, side = i % 2 ? 1 : -1;
      s += `<rect class="ghost" x="${x + 3}" y="${y}" width="70" height="92" rx="6"/>`;
      s += piece(a, a + 0.14, side * 140, -260, side * 50, x + 3, y,
        `<rect width="70" height="92" rx="6" fill="${YELLOW}" stroke="${INK}" stroke-width="3"/><circle cx="9" cy="9" r="3" fill="${INK}"/><circle cx="61" cy="9" r="3" fill="${INK}"/>${txt(ch, 35, 73, 70)}`);
    });
  });
  return s;
};

const step = (i: number, label: string, fill: string) => {
  const h = 90 + i * 80;
  return piece(0.1 + i * 0.22, 0.3 + i * 0.22, 0, 320, 0, 170 + i * 160, 400 - h,
    `<rect width="150" height="${h}" fill="${fill}" stroke="${INK}" stroke-width="3"/>${txt(label, 75, 44, 30)}`);
};

export const SCENES: Scene[] = [
  {
    id: "home", alt: "The crew hammers the name Mallank Gogri into place",
    title: "I build backends and AI agent systems.",
    text: "M.S. Computer Science student at the University of Southern California. Scroll and the crew builds the rest.",
    chips: ["Python", "FastAPI", "Next.js", "LLM agents", "C++"],
    links: [["Resume", LINKS.resume], ["GitHub", LINKS.github], ["LinkedIn", LINKS.linkedin]],
    art: nameArt(),
    moves: crew({
      beaver: [[0, 840, 400, -1], [0.2, 220, 400, 1], [0.6, 520, 400, 1], [0.9, 690, 400, -1]],
      pecker: [[0, 860, 330, -1], [0.45, 700, 280, -1], [0.75, 740, 170, -1], [1, 730, 400, -1]],
      jelly: [[0, -60, 200, 1], [0.3, 110, 190, 1], [0.7, 90, 280, 1], [1, 190, 400, 1]],
    }),
    log: ["plan: unrolled the blueprint", "lift: floating in the letters", "frame: hammering the name", "detail: straightening the last I", "plan: floor passes inspection"],
  },
  {
    id: "experience", alt: "A staircase rises from Mumbai to Los Angeles",
    title: "School and work",
    text: "B.Tech IT in Mumbai, a software internship on stock market data, then an M.S. at USC.",
    chips: ["CGPA 9.05 / 10", "150 ms P80 latency", "USC 2026 to 2028"],
    art: ground + step(0, "DJSCE", BLUE) + step(1, "INTERN", PEACH) + step(2, "USC", YELLOW)
      + piece(0.76, 0.9, 0, -200, 40, 565, 150, `<path d="M0 0V-80" stroke="${INK}" stroke-width="6"/><path d="M0 -80h70l-18 20 18 20H0z" fill="#e2483d"/>`),
    moves: crew({ beaver: [[0, 850, 400, -1], [0.4, 670, 400, -1], [1, 690, 400, -1]], pecker: [[0, -60, 200, 1], [0.3, 245, 310, 1], [0.55, 405, 230, 1], [1, 520, 150, 1]] }),
    log: ["plan: measuring the first step", "frame: setting DJSCE", "frame: stacking the internship", "lift: USC on top", "detail: flag is straight"],
  },
  {
    id: "trojan-connect", alt: "Student, club and venue agents wired to one rule layer",
    title: "Trojan Connect",
    text: "Campus agents negotiate bookings while code enforces the rules. Team of 4. Top 10 in AI out of 90+ teams.",
    chips: ["4.5 s request to booking", "1,999 clubs searchable", "my part: live data, assistant, Slack bot"],
    art: ground + wire(0.38, 0.52, "M150 134C150 230 300 250 325 250") + wire(0.48, 0.62, "M650 134C650 230 500 250 475 250") + wire(0.58, 0.7, "M400 135V214")
      + piece(0.05, 0.2, -260, 0, -20, 150, 98, box("STUDENT", BLUE)) + piece(0.14, 0.3, 0, -240, 12, 400, 98, box("CLUB", PEACH))
      + piece(0.23, 0.4, 260, 0, 20, 650, 98, box("VENUE", LILAC)) + piece(0.66, 0.8, 0, 200, 0, 400, 250, box("RULES", GREEN))
      + piece(0.82, 0.9, 0, -80, -30, 500, 222, tick),
    moves: crew({ owl: [[0, 60, 400, 1], [0.6, 200, 400, 1], [1, 230, 400, 1]], pecker: [[0, 850, 300, -1], [0.4, 270, 240, -1], [0.6, 560, 230, 1], [1, 700, 400, -1]] }),
    log: ["plan: three agents, one rule layer", "lift: placing the agent boxes", "detail: running the wires", "frame: bolting RULES under all of them", "plan: booking confirmed"],
  },
  {
    id: "zirccle", alt: "Clothes fly onto a wardrobe rail and get tagged",
    title: "Zirccle",
    text: "An AI wardrobe app: photos get tagged, and a style assistant answers over curated fashion knowledge.",
    chips: ["91 API operations", "237 automated tests", "714 req/s in local simulation"],
    art: ground + `<path d="M130 400V90H670V400" fill="none" stroke="${STEEL}" stroke-width="10"/>`
      + [BLUE, PEACH, LILAC, GREEN].map((c, i) => piece(0.1 + i * 0.14, 0.28 + i * 0.14, i % 2 ? 300 : -300, -150, i % 2 ? 60 : -60, 210 + i * 125, 96,
        `<path d="M0 0v18" stroke="${INK}" stroke-width="4"/><path d="M-22 18h44l34 30-20 22-12-10v96h-48V60l-12 10-20-22z" fill="${c}" stroke="${INK}" stroke-width="3"/>`)).join("")
      + ["TOP", "COAT", "SHIRT", "TEE"].map((t, i) => piece(0.6 + i * 0.07, 0.7 + i * 0.07, 0, 90, 20, 210 + i * 125, 290, box(t, YELLOW, 84, 34, 22))).join(""),
    moves: crew({ pecker: [[0, -60, 200, 1], [0.6, 160, 330, 1], [0.85, 585, 330, 1], [1, 720, 400, -1]], jelly: [[0, -60, 150, 1], [0.3, 270, 90, 1], [0.6, 640, 90, 1], [1, 740, 200, 1]] }),
    log: ["frame: rail bolted", "lift: flying in the clothes", "lift: hanging the last tee", "detail: tagging each one", "plan: wardrobe sorted"],
  },
  {
    id: "tracelayer", alt: "A web of money transfers with one laundering path lit up",
    title: "TraceLayer",
    text: "Financial-crime investigation with a money-flow graph. I built the graph engine. Top 3, Financial track.",
    chips: ["5.08M IBM AML transactions", "61.33 AUPRC, team model", "team of 4"],
    art: (() => {
      const n: [number, number][] = [[110, 210], [260, 80], [270, 300], [430, 190], [560, 70], [580, 310], [700, 180]];
      const link = (a: number, b: number) => `M${n[a]}L${n[b]}`;
      const thin = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6], [1, 4], [2, 5]]
        .map(([a, b], i) => wire(0.2 + i * 0.03, 0.32 + i * 0.03, link(a, b), STEEL)).join("");
      return ground + thin + [[0, 2], [2, 3], [3, 4], [4, 6]].map(([a, b], i) => wire(0.66 + i * 0.05, 0.71 + i * 0.05, link(a, b), "#e2483d")).join("")
        + n.map(([x, y], i) => piece(0.03 + i * 0.025, 0.16 + i * 0.025, 0, -300, 0, x, y, dot(28, i === 6 ? "#e2483d" : BLUE) + txt("$", 0, 11, 32))).join("");
    })(),
    moves: crew({ owl: [[0, 60, 400, 1], [1, 400, 400, 1]], pecker: [[0, 860, 120, -1], [0.66, 160, 190, 1], [0.86, 640, 170, 1], [1, 720, 400, -1]] }),
    log: ["lift: dropping in the accounts", "detail: stringing transfers", "plan: following the money", "detail: that path loops back", "plan: flagged for a human to review"],
  },
  {
    id: "wayfare-relay", alt: "A route drawn across a map, and a bell that calls a human",
    title: "Wayfare and Relay",
    text: "Wayfare plans group trips with specialist agents. Relay runs hospital busywork with agents that cannot approve their own requests.",
    chips: ["peak memory 589 MB to 163 MB", "Relay: 52/55 eval cases passed", "synthetic patient data only"],
    art: ground + piece(0.04, 0.2, -420, 0, 0, 90, 70, `<rect width="370" height="250" rx="12" fill="${GREEN}" stroke="${INK}" stroke-width="3"/><path d="M0 170q90-60 180-10t190-40M120 0q-20 130 60 250" fill="none" stroke="#fff" stroke-width="14"/>`)
      + wire(0.25, 0.55, "M140 280C180 200 260 260 270 180S370 140 410 110", "#e2483d")
      + [[140, 280], [270, 180], [410, 110]].map(([x, y], i) => piece(0.24 + i * 0.14, 0.34 + i * 0.14, 0, -120, 0, x, y, dot(14, YELLOW))).join("")
      + piece(0.56, 0.72, 0, -300, 0, 600, 230, `<path d="M-70 50q10-10 10-60a60 60 0 01120 0q0 50 10 60z" fill="${YELLOW}" stroke="${INK}" stroke-width="3"/><circle cy="66" r="14" fill="${INK}"/><circle cy="-58" r="10" fill="${INK}"/>`)
      + piece(0.76, 0.9, 0, 120, 0, 600, 340, box("A HUMAN DECIDES", "#fff", 250, 50, 28)),
    moves: crew({ beaver: [[0, 850, 400, -1], [0.6, 770, 400, -1], [1, 770, 400, -1]], pecker: [[0, -60, 100, 1], [0.55, 420, 100, 1], [0.75, 520, 190, 1], [1, 440, 400, 1]] }),
    log: ["lift: unrolling the map", "detail: drawing the route", "plan: checking the budget", "frame: hanging the bell", "plan: agents ask, people approve"],
  },
  {
    id: "latency-engine", alt: "An exchange engine conveyor behind scaffolding, marked work in progress",
    title: "LatencyEngine, still under construction",
    text: "A small exchange and trading system in C++20. AI agents wrote the first version and I am rebuilding it piece by piece to learn it.",
    chips: ["41 ns per match command", "268.7M Nasdaq messages replayed", "shared 4-vCPU cloud VM"],
    art: ground + `<path d="M90 400V60M250 400V60M550 400V60M710 400V60M90 90H710M90 90L250 180M710 90L550 180" stroke="${STEEL}" stroke-width="6" fill="none"/>`
      + piece(0.08, 0.25, 0, 220, 0, 150, 260, `<rect width="500" height="44" rx="22" fill="${STEEL}" stroke="${INK}" stroke-width="3"/>${Array.from({ length: 9 }, (_, i) => `<circle cx="${34 + i * 54}" cy="22" r="11" fill="#e8f0f8"/>`).join("")}`)
      + ["BUY", "SELL", "BUY", "SELL"].map((t, i) => piece(0.3 + i * 0.1, 0.44 + i * 0.1, -420, 0, 0, 230 + i * 110, 240, box(t, i % 2 ? PEACH : BLUE, 80, 36, 24))).join("")
      + piece(0.68, 0.82, 0, -260, 0, 400, 130, box("41 ns", INK, 210, 68, 48).replace(`fill="${INK}">41`, `fill="${YELLOW}">41`))
      + piece(0.82, 0.9, 0, 100, 8, 400, 358, box("WORK IN PROGRESS", YELLOW, 300, 40, 28)),
    moves: crew({ pecker: [[0, 850, 260, -1], [0.5, 610, 240, -1], [1, 730, 200, -1]], jelly: [[0, -60, 180, 1], [0.65, 260, 200, 1], [0.82, 200, 200, 1], [1, 160, 190, 1]] }),
    log: ["plan: scaffold stays up", "frame: conveyor bolted down", "detail: queueing orders", "lift: hanging the latency sign", "plan: tape on, back to learning"],
  },
  {
    id: "research", alt: "Books slide onto a shelf",
    title: "Research",
    text: "Papers on multilingual LLM evaluation, crop recommendation, chest X-rays and human action recognition.",
    chips: ["accepted at MAI-2026", "ICERECT 2025 (IEEE)", "two as first author"],
    art: ground + piece(0.04, 0.2, 0, 200, 0, 150, 300, `<rect width="500" height="22" fill="#8a6245" stroke="${INK}" stroke-width="3"/>`)
      + (["KNOWLEDGE", "FASAL", "X-RAY", "ACTION"] as const).map((t, i) => piece(0.2 + i * 0.16, 0.4 + i * 0.16, i % 2 ? 300 : -300, -200, i % 2 ? 45 : -45, 210 + i * 105, 90,
        `<rect width="70" height="210" rx="6" fill="${[BLUE, GREEN, LILAC, PEACH][i]}" stroke="${INK}" stroke-width="3"/><g transform="translate(44 105) rotate(-90)">${txt(t, 0, 0, 30)}</g>`)).join(""),
    moves: crew({ owl: [[0, 60, 400, 1], [0.5, 110, 400, 1], [1, 100, 400, 1]] }),
    log: ["frame: shelf level", "lift: fetching the papers", "plan: checking citations", "detail: one still being written", "plan: shelved"],
  },
  {
    id: "contact", alt: "The crew raises a flag on the finished roof",
    title: "The site is built. Come say hi.",
    text: LINKS.email,
    chips: ["built by the crew"],
    links: [["Email", `mailto:${LINKS.email}`], ["GitHub", LINKS.github], ["LinkedIn", LINKS.linkedin], ["Resume", LINKS.resume]],
    art: ground + piece(0.05, 0.3, 0, 250, 0, 190, 280, `<path d="M0 120V40L210 0 420 40V120z" fill="${PEACH}" stroke="${INK}" stroke-width="3"/>`)
      + piece(0.3, 0.45, 0, -260, 0, 400, 280, `<path d="M0 0V-220" stroke="${INK}" stroke-width="8"/>`)
      + piece(0.5, 0.75, 0, 150, 0, 404, 62, `<path d="M0 0h180l-30 40 30 40H0z" fill="${YELLOW}" stroke="${INK}" stroke-width="3"/>${txt("HELLO", 78, 55, 44)}`),
    moves: crew({ beaver: [[0, 850, 400, -1], [0.5, 650, 400, -1], [1, 660, 400, -1]], owl: [[0, 60, 400, 1], [1, 140, 400, 1]], pecker: [[0, 860, 100, -1], [0.7, 480, 320, -1], [1, 470, 320, -1]], jelly: [[0, -60, 100, 1], [0.6, 260, 150, 1], [1, 260, 170, 1]] }),
    log: ["frame: raising the roof", "lift: up goes the pole", "lift: unfurling the flag", "detail: all straight", "plan: handover complete"],
  },
];

// Server markup shows the finished floor, so the page reads fine before any script runs.
export const sceneSvg = (s: Scene) => s.art + (Object.keys(s.moves) as Pet[]).map((k) => {
  const [, x, y, f] = s.moves[k][s.moves[k].length - 1];
  return `<g transform="translate(${x} ${y})" data-actor="${k}">${pet(k).replace('class="face"', `class="face" transform="scale(${f * 1.15} 1.15)"`)}</g>`;
}).join("");
