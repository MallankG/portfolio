import type { Metadata } from "next";
import { Big_Shoulders, Figtree, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const display = Big_Shoulders({ subsets: ["latin"], weight: ["700", "900"], variable: "--display" });
const body = Figtree({ subsets: ["latin"], variable: "--body" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--mono" });

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const title = "Mallank Gogri | Software Engineer";
const description = "A portfolio built floor by floor as you scroll: backends, AI agent systems, low-latency C++ and research.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || (host ? `https://${host}` : "http://localhost:3000")),
  title,
  description,
  openGraph: { title, description, type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
