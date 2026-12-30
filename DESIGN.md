# Design

Black gallery: near-black ground, off-white type, very large wide headings with half set in outline, big screenshots, hairline rules.

- Core idea: four named agent cursors (Claude, GPT, Antigravity, Cursor) write each section's code as you scroll; the page renders from it. `lib/build.ts`, `components/build.tsx`.
- Page: `app/page.tsx`. Each section is a `Block`: one code line per part.
- Colour appears only in the agents and one warm accent for code strings and marks.
- Type: Archivo (widened for headings), JetBrains Mono for code.
- Built stays built. Free agents drift in the margins. "Skip the build" and reduced motion show the finished page.
- Sections are at least one screen tall, in resume order: About, Education, Experience, Projects, Research, Leadership, Extracurricular, Contact.
- Each part: the agent types its line, drags out its frame, then fills it (letters and lines rise in, pictures wipe in behind a scan line).
