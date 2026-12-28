# Mallank Gogri Portfolio

My recruiter-facing portfolio: a one-page Next.js site styled like a macOS desktop, where a dock at the bottom jumps between sections.

**[Live site](https://mallankg.github.io/portfolio/)**

![The portfolio home section: name, short intro, links, key numbers and the macOS-style dock](docs/images/home.jpg)

## What it shows

- **Home**: who I am, links to my resume, GitHub, LinkedIn and email.
- **Education**, **Skills**, **Experience**
- **Projects**: a featured project, a grid of other projects, and my peer-reviewed publications.
- **Achievements**: awards and positions of responsibility.
- **Contact**

Extras: a Lottie welcome animation (shown once per browser session), an animated starfield background drawn on a `<canvas>`, and a dock that grows icons near the mouse, like the real macOS dock.

## Stack

- Next.js 16 (App Router) with React 19 and TypeScript
- Tailwind CSS 4 plus plain CSS files in `app/styles/`
- Framer Motion for animation, `@lottiefiles/dotlottie-react` for the welcome animation, `lucide-react` for icons
- Built as a static site (`output: "export"` in `next.config.ts`)

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm run lint       # ESLint
npm run build      # static export into out/
npm run start
```

## Environment

Copy `.env.example` to `.env.local` if you need it. The code only reads `NEXT_PUBLIC_SITE_URL`, which sets the base URL for social preview links (it falls back to `http://localhost:3000`).

## Project structure

```
app/
  layout.tsx           fonts, page title and social preview metadata
  page.tsx             renders every section and the dock
  globals.css          Tailwind setup, imports app/styles/*.css
  styles/              CSS per section (base, projects, skills, timeline, resume, contact, bento)
components/
  sections/            one component per section (home, education, skills, ...)
  ui/mac-os-dock.tsx   the dock with magnifying icons
  ui/stars-background.tsx   canvas starfield
  ui/welcome-animation.tsx  Lottie intro overlay
public/                dock icons, background image, social preview image
.github/workflows/deploy.yaml   builds and deploys to GitHub Pages
```

## Deploy

Every push to `main` runs `.github/workflows/deploy.yaml`, which builds the static export and publishes `out/` to GitHub Pages. Because the site is a static export, any static host (for example Vercel) also works with the repo root as the project root.

## Why

Recruiters spend a few seconds on a portfolio. I wanted one page that shows my projects, research and experience quickly, and that is fun enough to make someone stay a bit longer.

## What I learned

- Exporting a Next.js App Router site as plain static files (`output: "export"`, unoptimized images) so it can run on GitHub Pages.
- Importing images statically so their paths still work when the site is served under a sub-path.
- Writing a smooth canvas animation with `requestAnimationFrame`, including mouse parallax and shooting stars.
- Building the macOS dock magnification effect with a cosine curve based on the mouse distance to each icon.
- Deploying with GitHub Actions: build, upload the artifact, then deploy to Pages.

## License

MIT License with Claude Restriction. See [LICENSE](LICENSE).
