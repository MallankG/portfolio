import type { NextConfig } from "next";

// GitHub Pages gets a static export. Vercel runs Next, which adds the server route for Spotify
// (files named *.vercel.ts only exist there).
const vercel = !!process.env.VERCEL;

const nextConfig: NextConfig = {
  output: vercel ? undefined : "export",
  pageExtensions: [...(vercel ? ["vercel.ts"] : []), "tsx", "ts"],
  images: { unoptimized: true },
  // If you are deploying to https://<username>.github.io/<repository-name>,
  // uncomment the line below and replace 'portfolio' with your repository name.
  // basePath: "/portfolio",
};

export default nextConfig;
