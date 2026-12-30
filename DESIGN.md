# Design

Black gallery: near-black ground, off-white type, very large wide headings with half set in outline, big screenshots, hairline rules.

- Core idea: when the scroll locks on a screen, four named agent cursors (Claude, GPT, Antigravity, Cursor) build it: a line of code, then the part. Text is typed at the cursor; cards and pictures are dragged in and dropped. `lib/build.ts`, `components/build.tsx`.
- Page: `app/page.tsx`. Each screen is a `Block`: an editor panel (code and agent status) beside one code line per part.
- Colour appears only in the agents and one warm accent. Dark and light themes: follows the system, the switch is remembered.
- Type: Archivo (widened for headings), JetBrains Mono for code.
- Built stays built. "Skip the build" and reduced motion show the finished page.
- A fixed nav bar; one screen per section with scroll snapping (looser on phones, where sections run long).
- Order: About, Education (USC, then DJ Sanghvi, with the roles held at each), Experience, Skills, Projects, Research, Extracurricular, Off hours, Contact.
