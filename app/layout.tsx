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

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${font.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
