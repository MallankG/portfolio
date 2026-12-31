# Design

Black gallery: near-black ground, off-white type, very large wide headings with half set in outline, big screenshots, hairline rules.

- Core idea: four named agent cursors (Claude, GPT, Antigravity, Cursor) build each screen as it scrolls in, finished by the time it locks: a line of code, then the part. Text is typed at the cursor; cards and pictures are dragged in and dropped. `lib/build.ts`, `components/build.tsx`.
- Page: `app/page.tsx`. Each screen is a `Block`: an editor panel (code and agent status) beside one code line per part.
- Colour appears only in the agents and one warm accent. Dark and light themes: follows the system, the switch is remembered.
- Type: Archivo (widened for headings), JetBrains Mono for code.
- Built stays built. "Skip the build" and reduced motion show the finished page.
- A fixed nav bar; normal smooth scrolling, each screen pinned for a short stretch (CSS sticky, no snapping). `lib/fit.ts` shrinks a screen to fit; on phones long screens scroll first, then pin.
- Order: About, Education (one screen: USC and DJ Sanghvi side by side, with the roles held at each), Experience, Skills, Projects, Research, Extracurricular, Off hours, Contact.
- Skills carry logos (`components/logo.tsx`); off hours has a drawn trail and a bowled ball (`components/offhours.tsx`). Research roles and papers share one screen.
- Projects is one screen: a carousel of every project (`components/carousel.tsx`). It turns by itself (with a Pause button, and stops while hovered, focused or open). A card opens that project's screen in a dialog; deep projects link on to `/projects/<slug>`.
- Each agent has an identity (`lib/agents.ts`): pointer shape, mark, job title, way of travelling and waiting, and things it says. Claude writes in arcs, GPT moves on the grid, Antigravity floats, Cursor dashes.
- Projects without a screenshot show a drawing of how they work (`components/sketch.tsx`).
