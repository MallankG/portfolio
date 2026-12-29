# Design

A flat, side-on 2D island in daylight (no 3D). Four builders put up one building per stop; the island slides past.

- World: `lib/island.ts` (SVG plots, buildings, camera, build timing), `lib/crew.ts` (the four figures).
- Page: `app/page.tsx` holds one `[data-stop]` section per building, in the same order as `buildings()`.
- Colour: sky, grass, sand with coral, violet, sun and teal buildings; panels are white with navy text.
- Type: Fredoka for headings, Figtree for reading.
- Motion: every part is carried and fixed by a pet, driven by scroll. Off with "Skip the animation" or reduced motion.
