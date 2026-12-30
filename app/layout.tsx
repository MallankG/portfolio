import type { Metadata } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const font = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--mono" });
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const title = "Mallank Gogri | Software Engineer";
const description = "Backends, AI agent systems and low-latency C++: projects, experience and research.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || (host ? `https://${host}` : "http://localhost:3000")),
  title,
  description,
  openGraph: { title, description, type: "website" },
};

// set the theme and hide the parts before first paint so nothing flashes; if the build never starts, show the page after 4 s
const BOOT = `var h=document.documentElement;h.dataset.theme=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");if(!matchMedia("(prefers-reduced-motion: reduce)").matches){h.dataset.live="";setTimeout(function(){if(!window.__built)delete h.dataset.live},4000)}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${font.variable} ${mono.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: BOOT }} /></head>
      <body>{children}</body>
    </html>
  );
}
