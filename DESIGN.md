# Design

White paper, navy ink, one orange accent. Line drawings and screenshots stand on a continuous ground line.
The pets are the only full-colour things on the page: they are the builders, everything else is what they build.

- Colour: tokens in `app/globals.css` (`--paper`, `--ink`, `--soft`, `--accent`, `--line`), with a dark set.
- Type: Schibsted Grotesk for everything.
- Shapes: square corners, 1.5px strokes, no shadows or cards.
- Motion: everything arrives by a pet's hand (`lib/build.ts`). Markup hooks: `data-floor`, `data-card`, `data-job`, `data-hang`, `data-flow`, `.ground`, and `.p` / `.w` inside drawings.
