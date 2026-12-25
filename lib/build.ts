// GSAP choreography. Positions are measured once, at home, then played back; nothing is re-aimed per frame.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { pet } from "./crew";
import { SCENES } from "./scenes";
import type { Pet } from "./projects";

gsap.registerPlugin(ScrollTrigger);

const CREW: Pet[] = ["beaver", "jelly", "pecker", "owl"];
const JOB = CREW.length; // four jobs overlap, one per pet, so each pet's own jobs run back to back

const hire = (host: Element, key: Pet) => {
  const el = document.createElement("div");
  el.className = "worker";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<svg viewBox="-45 -95 90 100">${pet(key)}</svg>`;
  el.querySelector(".pet")!.classList.add("working");
  host.appendChild(el);
  return el;
};

/** A few quick knocks, rocking around the feet. */
const hammer = (tl: gsap.core.Timeline, worker: HTMLElement, side: number, at: number, duration: number) =>
  tl.fromTo(worker.firstElementChild, { rotation: 0 }, { rotation: side * 16, transformOrigin: "50% 95%", duration: duration / 6, repeat: 5, yoyo: true, immediateRender: false }, at);

function buildFloor(scene: (typeof SCENES)[number], opening: boolean, pets: HTMLElement[]) {
  const section = document.getElementById(scene.id)!;
  const stage = section.querySelector<HTMLElement>(".stage")!;
  const card = stage.querySelector<HTMLElement>(".card")!;
  const log = stage.querySelector<HTMLElement>(".log")!;
  const box = stage.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  const small = vw < 560, scale = small ? 0.72 : 1;

  const art = [...stage.querySelectorAll<SVGElement>(".p, .w")].sort((a, b) => Number(a.dataset.a) - Number(b.dataset.a));
  const jobs: Element[] = [card, ...art, ...card.querySelectorAll("[data-job]")];

  // Measure every home before anything moves.
  const homes = jobs.map((el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left - box.left, top: r.top - box.top, width: r.width, height: r.height };
  });

  const rest = [28, vw - 28, 84, vw - 84].map((x) => ({ x: x - box.left, y: Math.min(box.height, window.innerHeight - 52) - 8 }));
  const workers = CREW.map((key, i) => {
    const w = hire(stage, key);
    pets.push(w);
    gsap.set(w, { ...rest[i], scale });
    return w;
  });
  const at = rest.map((p) => ({ ...p }));

  const total = jobs.length + JOB - 1;
  const tl = gsap.timeline({
    defaults: { ease: "power1.inOut" },
    scrollTrigger: opening ? undefined : {
      trigger: section,
      start: "top 55%",
      end: getComputedStyle(stage).position === "sticky" ? "bottom bottom" : "bottom 80%",
      scrub: 0.8,
    },
    onUpdate: () => {
      const p = tl.progress();
      card.toggleAttribute("data-done", p > 0.95);
      log.textContent = "> " + scene.log[Math.min(4, Math.floor(p * 5))];
    },
  });

  const walk = (n: number, to: { x: number; y: number }, when: number, duration: number) => {
    const from = { ...at[n] };
    tl.set(workers[n].firstElementChild, { scaleX: to.x < from.x ? -1 : 1 }, when);
    tl.fromTo(workers[n], from, { ...to, duration, immediateRender: false }, when);
    at[n] = to;
  };

  jobs.forEach((el, i) => {
    const n = i % JOB, side = i % 2 ? 1 : -1, home = homes[i], w = workers[n];
    const fetch = JOB * 0.25, move = JOB * 0.5, fix = JOB * 0.25;

    if (el instanceof SVGPathElement) {
      // The pet walks the wire, and the wire follows it.
      const matrix = el.getScreenCTM()!, length = el.getTotalLength();
      const point = (t: number) => {
        const q = el.getPointAtLength(t * length).matrixTransform(matrix);
        return { x: q.x - box.left, y: q.y - box.top + 30 };
      };
      gsap.set(el, { attr: { "stroke-dashoffset": 1 }, autoAlpha: 0 });
      walk(n, point(0), i, fetch);
      const pen = { t: 0 };
      tl.set(el, { autoAlpha: 1 }, i + fetch);
      tl.fromTo(pen, { t: 0 }, {
        t: 1, duration: move + fix, ease: "none", immediateRender: false,
        onUpdate: () => { el.setAttribute("stroke-dashoffset", String(1 - pen.t)); gsap.set(w, point(pen.t)); },
      }, i + fetch);
      at[n] = point(1);
      return;
    }

    if (el instanceof HTMLElement && el !== card) {
      // Words are laid down left to right with the pet walking along underneath.
      const under = home.top + home.height + 30;
      gsap.set(el, { clipPath: "inset(-10% 100% -10% 0%)" });
      walk(n, { x: home.left, y: under }, i, fetch);
      tl.fromTo(el, { clipPath: "inset(-10% 100% -10% 0%)" }, { clipPath: "inset(-10% 0% -10% 0%)", duration: move + fix, ease: "none", immediateRender: false }, i + fetch);
      walk(n, { x: home.left + home.width, y: under }, i + fetch, move + fix);
      tl.set(el, { clipPath: "none" }, i + JOB);
      return;
    }

    // Boxes are fetched from the side of the screen, carried home and hammered in.
    const cx = home.left + home.width / 2, cy = home.top + home.height / 2;
    const pile = { x: side < 0 ? 30 - box.left : vw - 30 - box.left, y: Math.min(box.height - 70, Math.max(70, cy + 40)) };
    const unit = el instanceof SVGElement ? el.ownerSVGElement!.getScreenCTM()!.a : 1;
    const away = { x: (pile.x - cx) / unit, y: (pile.y - 40 - cy) / unit, rotation: side * 8 };
    gsap.set(el, { ...away, autoAlpha: 0 });
    walk(n, pile, i, fetch);
    tl.set(el, { autoAlpha: 1 }, i + fetch);
    tl.fromTo(el, away, { x: 0, y: 0, rotation: 0, duration: move, immediateRender: false }, i + fetch);
    const hold = home.height / 2 + 54 * scale; // the pet stays under the piece for the whole trip
    tl.fromTo(w, { ...pile }, { x: cx, y: cy + hold, duration: move, immediateRender: false }, i + fetch);
    at[n] = { x: cx, y: cy + hold };
    walk(n, { x: side < 0 ? home.left - 14 : home.left + home.width + 14, y: Math.min(home.top + home.height, cy + 36) }, i + fetch + move, fix * 0.3);
    tl.set(w.firstElementChild, { scaleX: -side }, i + fetch + move + fix * 0.3);
    hammer(tl, w, -side, i + fetch + move + fix * 0.3, fix * 0.7);
  });

  workers.forEach((w, n) => {
    const last = n + JOB * Math.ceil((jobs.length - n) / JOB);
    walk(n, rest[n], last, JOB * 0.25);
    if (small) tl.to(w, { autoAlpha: 0, duration: 0.5 }, last + JOB * 0.25); // resting pets would cover text
  });
  tl.to({}, { duration: total * 0.06 }, total + 1); // hold the finished floor before it scrolls away

  if (opening) tl.duration(10);
}

/** Cards and lists below the floors play once as they come into view. */
function buildFlow(pets: HTMLElement[]) {
  document.querySelectorAll<HTMLElement>("[data-flow]").forEach((el, i) => {
    const scrollTrigger = { trigger: el, start: "top 90%", once: true };
    const wipe = { clipPath: "inset(-10% 100% -10% 0%)" }, open = { clipPath: "inset(-10% 0% -10% 0%)" };

    if (!el.classList.contains("room")) {
      gsap.fromTo(el, wipe, { ...open, duration: 0.6, ease: "power1.out", clearProps: "clipPath", scrollTrigger });
      return;
    }

    const side = i % 2 ? 1 : -1;
    const w = hire(el, CREW[i % CREW.length]);
    pets.push(w);
    w.classList.add("on-card");
    gsap.set(w, { [side < 0 ? "left" : "right"]: 14, top: 4, scale: 0.8 });
    gsap.set(w.firstElementChild, { scaleX: -side });

    const tl = gsap.timeline({ scrollTrigger });
    tl.from(el, { x: side * 260, autoAlpha: 0, rotation: side * 2, duration: 0.6, ease: "power3.out", clearProps: "transform" });
    hammer(tl, w, -side, 0.6, 0.7);
    tl.from(el.querySelectorAll("[data-part]"), { ...wipe, duration: 0.4, stagger: 0.12, ease: "none", clearProps: "clipPath" }, 0.6);
    tl.to(w, { autoAlpha: 0, y: -24, duration: 0.3 });
  });
}

/** Sets up the whole page and returns the function that puts it back to its finished state. */
export function startBuild() {
  const pets: HTMLElement[] = [];
  const context = gsap.context(() => {
    SCENES.forEach((scene, i) => buildFloor(scene, i === 0 && window.scrollY < window.innerHeight, pets));
    buildFlow(pets);
  });
  return () => {
    context.revert();
    pets.forEach((p) => p.remove());
    document.querySelectorAll(".card[data-done]").forEach((c) => c.removeAttribute("data-done"));
  };
}
