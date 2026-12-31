# Mallank Gogri Portfolio

A portfolio that four AI agents build as you scroll. As a screen scrolls in, the agents type its code and text and drag its cards and pictures into place; it is finished by the time the screen locks.

**[Live site](https://mallankg.github.io/portfolio/)**

![The home screen: name, short intro and the editor panel where the four agents work](docs/images/home.jpg)

```bash
npm ci
npm run dev
```

- Facts: `lib/profile.ts` and `lib/projects.ts`
- Page: `app/page.tsx`, one full-screen `Block` per section, one code line per part
- Projects carousel: `components/carousel.tsx`; detailed pages from `lib/deep.ts` at `/projects/<slug>`
- Your photo: `assets/headshot.jpeg` (portrait, about 4:5)
- The agents: `lib/build.ts` and `components/build.tsx`

## Why

A list of projects is easy to skim past. Watching it get written makes each one stick, and "Skip the build" is there for anyone in a hurry.

## What I learned

Scroll snapping made the page feel jerky. Plain scrolling with each screen pinned for a moment keeps it smooth and still shows one complete screen at a time.

## Spotify

The "Off hours" player reads your listening through `app/api/spotify`, which runs on Vercel only.

1. Create an app at developer.spotify.com/dashboard (needs Spotify Premium). Redirect URI: `http://127.0.0.1:8888/callback`.
2. Put `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` in `.env.local` (git ignores it), run `node scripts/spotify-token.mjs` and agree in the browser.
3. In Vercel, Project Settings, Environment Variables, add `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN`, then redeploy.

The token may stop working after some months; rerun step 2 if the panel disappears.
GitHub Pages gets the same data: the deploy workflow sets `NEXT_PUBLIC_SPOTIFY_URL` to the Vercel function, so the keys live only in Vercel.

## Deploy

Every push to `main` runs `.github/workflows/deploy.yaml`, which builds the static export and publishes it to GitHub Pages. Vercel builds the same repo with the Spotify route included.

## License

MIT License with Claude Restriction. See [LICENSE](LICENSE).
