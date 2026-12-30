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

## Spotify

The "On repeat" panel reads your listening through `app/api/spotify`, which runs on Vercel only.

1. Create an app at developer.spotify.com/dashboard (needs Spotify Premium). Redirect URI: `http://127.0.0.1:8888/callback`.
2. Run `SPOTIFY_CLIENT_ID=... SPOTIFY_CLIENT_SECRET=... node scripts/spotify-token.mjs` and agree in the browser.
3. In Vercel, Project Settings, Environment Variables, add `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN`, then redeploy.

The token may stop working after some months; rerun step 2 if the panel disappears.
A static copy on GitHub Pages can use the same data by building with `NEXT_PUBLIC_SPOTIFY_URL=https://<vercel-domain>/api/spotify`.
