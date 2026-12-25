# Portfolio

A scroll-built portfolio: nothing appears until one of four pets carries it into place as you scroll.

```bash
npm ci
npm run dev
```

- Facts: `lib/profile.ts` and `lib/projects.ts`
- Floors (drawings): `lib/scenes.ts`
- Characters: `lib/crew.ts`

## Why

A list of projects is easy to skim past. Watching them get built makes each one stick, and "Skip the build" is there for anyone in a hurry.

## What I learned

Tying motion to scroll position, not to time, makes it reversible and keeps the page readable without any script.
