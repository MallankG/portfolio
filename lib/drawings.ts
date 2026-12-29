// Line drawings for the things that have no screenshot. Every `p` is a piece a pet carries in,
// every `w` a wire a pet walks. The viewBox is 240 by 160 and y=160 is the ground.
const p = (label: string, inner: string) => `<g class="p" data-label="${label}">${inner}</g>`;
const w = (d: string, accent = false) => `<path class="w${accent ? " hot" : ""}" d="${d}" pathLength="1" stroke-dasharray="1"/>`;
const box = (label: string, x: number, y: number, wd: number, h: number, rx = 0) => p(label, `<rect x="${x}" y="${y}" width="${wd}" height="${h}" rx="${rx}"/>`);
const hot = (label: string, inner: string) => p(label, `<g class="hot">${inner}</g>`);
const bars = (x: number, y: number, ...widths: number[]) => widths.map((n, i) => `<path d="M${x} ${y + i * 10}h${n}"/>`).join("");

export const DRAWINGS = {
  bridge: // Mumbai: the sea link
    w("M108 20L14 160") + w("M108 50L45 160") + w("M108 80L76 160") + w("M108 20L202 160") + w("M108 50L171 160") + w("M108 80L140 160")
    + p("the tower", `<path d="M108 160V6"/>`) + hot("a taxi", `<path d="M34 158v-10l8-9h20l8 9h9v10z"/>`),
  tommy: // Los Angeles: palms and hills
    p("a hill", `<path d="M2 160q48-64 100 0"/>`) + p("another hill", `<path d="M70 160q62-96 130 0"/>`)
    + p("a palm trunk", `<path d="M208 160q-10-60 4-108"/>`) + p("palm leaves", `<path d="M212 52q-30-18-46 8M212 52q-6-34-36-30M212 52q22-28 26 2M212 52q28-4 24 26"/>`)
    + hot("the sun", `<circle cx="52" cy="52" r="20"/>`),
  bench: // what is on the workbench now
    box("the bench top", 24, 104, 192, 12) + p("bench legs", `<path d="M40 116v44M200 116v44M40 140h160"/>`)
    + box("a screen", 62, 40, 92, 62, 4) + hot("some code", bars(74, 56, 50, 66, 34, 56)) + box("a mug", 176, 82, 22, 22, 3),
  college:
    p("the steps", `<path d="M28 160v-10h184v10"/>`) + box("the walls", 46, 78, 148, 72) + p("the roof", `<path d="M36 78L120 30l84 48z"/>`)
    + p("pillars", `<path d="M70 92v58M100 92v58M140 92v58M170 92v58"/>`) + hot("the flag", `<path d="M120 30V6h26l-7 8 7 8h-26"/>`),
  market: // the internship: pipelines over market data
    box("a screen", 38, 30, 164, 106, 4) + p("the stand", `<path d="M108 136v24M132 136v24M84 160h72"/>`)
    + p("candles", `<path d="M62 74v44M56 84h12v24H56zM92 60v46M86 70h12v24H86zM122 72v40M116 80h12v22h-12z"/>`)
    + w("M58 104L90 80L118 92L148 58L184 46", true),
  papers:
    p("a paper", `<path d="M58 30h92v118H58z"/>`) + p("another paper", `<path d="M74 42h92v118H74z"/>`) + p("the top paper", `<path d="M90 54h92v106H90z"/>`)
    + p("the text", bars(104, 74, 64, 64, 46)) + hot("a chart", `<path d="M104 140v-16M120 140v-28M136 140v-20M152 140v-38"/>`),
  campus: // Trojan Connect: agents negotiating
    box("a request", 14, 34, 86, 60, 6) + p("the club", bars(28, 52, 58, 46, 30)) + box("a booking desk", 140, 66, 86, 94)
    + p("the desk windows", `<path d="M154 82h20v18h-20zM192 82h20v18h-20zM172 160v-34h22v34"/>`) + w("M100 52C140 36 170 40 182 66") + w("M140 120C100 130 70 118 58 94")
    + hot("the permission check", `<path d="M104 92l16-7 16 7v13q-3 15-16 21q-13-6-16-21zM112 105l6 7 11-13"/>`),
  trace: // TraceLayer: money paths
    w("M36 118L90 60") + w("M90 60L150 92") + w("M150 92L206 40", true) + w("M36 118L104 140") + w("M104 140L150 92") + w("M150 92L204 136", true)
    + ["36 118", "90 60", "104 140"].map((c) => p("an account", `<circle cx="${c.split(" ")[0]}" cy="${c.split(" ")[1]}" r="12"/>`)).join("")
    + hot("a flagged account", `<circle cx="150" cy="92" r="17"/><path d="M150 83v11M150 100v1"/>`)
    + p("an account", `<circle cx="206" cy="40" r="12"/>`) + p("an account", `<circle cx="204" cy="136" r="12"/>`),
  wardrobe: // Zirccle
    p("the rail", `<path d="M22 160V28h196v132"/>`)
    + p("a shirt", `<path d="M62 28v14l-24 14 9 18 9-5v45h34V69l9 5 9-18-24-14V28"/>`)
    + hot("a dress", `<path d="M152 28v16l-9 6 8 24-22 66h60l-22-66 8-24-9-6V28"/>`)
    + box("a shoe box", 94, 136, 36, 24, 2) + p("a tag", `<path d="M190 66h20v26l-10 9-10-9zM200 66V28"/>`),
  exchange: // LatencyEngine: an order book
    p("the spine", `<path d="M120 18v142"/>`)
    + [[34, 30, 80], [62, 52, 52], [86, 74, 28]].map(([x, y, n]) => box("a bid", x, y, n, 16)).join("")
    + [[126, 96, 30], [126, 118, 54], [126, 140, 84]].map(([x, y, n]) => p("an ask", `<g class="hot"><rect x="${x}" y="${y}" width="${n}" height="16"/></g>`)).join("")
    + w("M150 24h54v44h-30") + p("an arrow", `<path d="M184 58l-12 10 12 10"/>`),
  route: // Wayfare: a group trip
    w("M22 140C60 140 40 70 90 72S130 128 164 110S178 46 212 42", true)
    + p("a start", `<circle cx="22" cy="140" r="9"/>`)
    + p("a stop", `<path d="M90 72c-22-24-16-48 0-48s22 24 0 48z"/><circle cx="90" cy="42" r="6"/>`)
    + p("another stop", `<path d="M164 110c-22-24-16-48 0-48s22 24 0 48z"/><circle cx="164" cy="80" r="6"/>`)
    + hot("the finish flag", `<path d="M212 42V12h24l-7 8 7 8h-24"/>`) + p("the map edge", `<path d="M40 160l16-10 40 8 40-8 40 8 30-6"/>`),
  envelope:
    p("the envelope", `<path d="M20 56h200v104H20z"/>`) + p("the flap", `<path d="M20 56l100 66 100-66"/>`)
    + hot("a letter", `<path d="M70 56V14h100v42"/>` + bars(86, 28, 68, 48)),
};
export type Drawing = keyof typeof DRAWINGS;
