# Design

Quiet and minimal: a white page, one ink colour, one blue accent, thin line drawings.

- Page: `app/page.tsx`. A left margin column holds each section's heading and drawing; content sits to the right.
- Builders: `components/art.tsx` draws the four pets as single-weight line art, each making one thing.
- Motion: each drawing draws itself once when it comes into view (`components/draw.tsx`). Nothing else moves. Off with reduced motion.
- Type: Schibsted Grotesk throughout.
- Projects: three with real screenshots, three as rows, the rest behind "more projects". Detail opens on request.
- No cards, gradients, shadows, scroll-jacking or 3D.
