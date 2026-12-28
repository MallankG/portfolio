// The build crew: original characters, feet at (0,0). Moving parts carry classes that CSS animates.
import type { Pet } from "./projects";
const EYE = (x: number, y: number, r = 4) => `<g class="eye"><circle cx="${x}" cy="${y}" r="${r}" fill="#14213d"/><circle cx="${x + 1.3}" cy="${y - 1.3}" r="${r / 3}" fill="#fff"/></g>`;
const HAT = (x: number, y: number, c: string) => `<g transform="translate(${x} ${y})"><path d="M-17 0a17 15 0 0 1 34 0z" fill="${c}"/><rect x="-22" y="-2" width="44" height="6" rx="3" fill="${c}"/></g>`;
export const CREW: Record<Pet, string> = {
  owl: `
    <g class="fly fly-l"><path d="M-20 -44q-30 -14 -42 4q10 0 9 9q9 -4 11 5q10 -6 22 2z" fill="#a85d38"/></g>
    <g class="fly fly-r"><path d="M20 -44q30 -14 42 4q-10 0 -9 9q-9 -4 -11 5q-10 -6 -22 2z" fill="#a85d38"/></g>
    <ellipse cx="0" cy="-34" rx="27" ry="32" fill="#c8744a"/><ellipse cx="0" cy="-26" rx="17" ry="21" fill="#f4dcc0"/>
    <path d="M-23 -56l-4 -20 18 11zM23 -56l4 -20 -18 11z" fill="#c8744a"/>
    <circle cx="-11" cy="-50" r="11" fill="#fff"/><circle cx="11" cy="-50" r="11" fill="#fff"/>${EYE(-10,-50,5)}${EYE(10,-50,5)}
    <path d="M-4 -43h8l-4 8z" fill="#f2b134"/>
    <g class="arm"><rect x="12" y="-36" width="34" height="24" rx="2" fill="#2f6fb3"/><path d="M17 -30h24M17 -24h18M17 -18h22" stroke="#dcecff" stroke-width="2"/><ellipse cx="14" cy="-28" rx="8" ry="13" fill="#a85d38"/></g>
    <path class="leg" d="M-12 -3h8" stroke="#f2b134" stroke-width="5" stroke-linecap="round"/><path class="leg" d="M4 -3h8" stroke="#f2b134" stroke-width="5" stroke-linecap="round"/>`,
  beaver: `
    <ellipse cx="-27" cy="-9" rx="20" ry="9" fill="#6b4a35" transform="rotate(-18 -27 -9)"/>
    <ellipse cx="0" cy="-30" rx="24" ry="29" fill="#8a6245"/><ellipse cx="3" cy="-23" rx="14" ry="18" fill="#d9b99b"/>
    <circle cx="4" cy="-55" r="20" fill="#8a6245"/><circle cx="-12" cy="-70" r="6" fill="#6b4a35"/>
    ${EYE(-1,-59)}${EYE(14,-59)}<ellipse cx="14" cy="-50" rx="9" ry="6" fill="#d9b99b"/><circle cx="17" cy="-52" r="3.5" fill="#14213d"/>
    <path d="M10 -45h9v8h-9z" fill="#fff" stroke="#14213d" stroke-width="1"/>${HAT(3,-70,"#f2b134")}
    <g class="tool"><rect x="14" y="-36" width="34" height="6" rx="3" fill="#b9854f"/><rect x="43" y="-49" width="14" height="30" rx="3" fill="#56657f"/><circle cx="17" cy="-33" r="7" fill="#6b4a35"/></g>
    <path class="leg" d="M-13 -2h9" stroke="#4b3324" stroke-width="6" stroke-linecap="round"/><path class="leg" d="M6 -2h9" stroke="#4b3324" stroke-width="6" stroke-linecap="round"/>`,
  pecker: `
    <path d="M-20 -22l-17 24 22 -10z" fill="#1f2a44"/>
    <ellipse cx="-2" cy="-34" rx="20" ry="28" fill="#1f2a44"/><ellipse cx="5" cy="-29" rx="11" ry="18" fill="#f5f5f0"/>
    <g class="head"><circle cx="4" cy="-62" r="17" fill="#f5f5f0"/><path d="M-13 -64q3 -28 30 -13q-13 2 -16 10z" fill="#e2483d"/>${EYE(8,-64)}<path d="M19 -63l27 5 -27 6z" fill="#56657f"/></g>
    <g class="wing"><path d="M-12 -47q-20 20 1 33q14 -10 9 -29z" fill="#33456b"/><path d="M-13 -34l10 8" stroke="#f5f5f0" stroke-width="3"/></g>
    <path class="leg" d="M-8 -7v7h9" stroke="#f2b134" stroke-width="4" fill="none" stroke-linecap="round"/><path class="leg" d="M7 -7v7h9" stroke="#f2b134" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  jelly: `
    <g class="drift"><path d="M-30 -52a30 34 0 0 1 60 0q-8 8 -15 0q-7 8 -15 0q-8 8 -15 0q-7 8 -15 0z" fill="#8f7ae5"/>
    <path d="M-19 -68q6 -12 18 -13" stroke="#d9d0ff" stroke-width="4" fill="none" stroke-linecap="round"/>${EYE(-9,-56,4.5)}${EYE(10,-56,4.5)}
    <path d="M-4 -47q4 4 9 0" stroke="#14213d" stroke-width="2" fill="none"/>
    <g class="arm" stroke="#8f7ae5" stroke-width="5" fill="none" stroke-linecap="round"><path d="M-19 -47q-9 14 0 25t-2 18"/><path d="M-6 -47q8 16 -1 27t3 16"/><path d="M8 -47q-8 14 1 26t-3 17"/><path d="M20 -47q10 13 1 24t4 19"/></g></g>`,
};
export const pet = (key: Pet, attrs = "") => `<g class="pet pet-${key}" data-pet="${key}" ${attrs}><g class="face"><g class="bob">${CREW[key]}</g></g></g>`;
