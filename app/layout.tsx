import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--sans" });

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const title = "Mallank Gogri | Software Engineer";
const description = "Backends, AI agent systems, low-latency C++ and research, built piece by piece as you scroll.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || (host ? `https://${host}` : "http://localhost:3000")),
  title,
  description,
  openGraph: { title, description, type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={sans.variable}>
      <body>{children}</body>
    </html>
  );
}
