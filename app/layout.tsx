import fs from "node:fs";
import path from "node:path";
import type { Metadata, Viewport } from "next";
import { Recursive } from "next/font/google";
import { GAMES } from "@/content/games";
import { SITE } from "@/content/studies";
import { loadGame } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import "./globals.css";

// One family, two voices: Recursive's MONO axis sets every measured value in the same face as the prose.
const rec = Recursive({ subsets: ["latin"], axes: ["MONO", "CASL"], variable: "--font-rec", display: "swap" });

// Site-wide share image: public/og.png when present, else the first final (non-temporary) poster.
function defaultOgImage(): string | undefined {
  if (fs.existsSync(path.join(process.cwd(), "public", "og.png"))) return "/og.png";
  for (const g of GAMES) {
    const m = loadGame(g.slug).media;
    if (m.poster && !m.posterIsTemp) return m.poster;
  }
  return undefined;
}

const og = defaultOgImage();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE.title, template: `%s | ${SITE.title}` },
  description: SITE.description,
  openGraph: {
    type: "website",
    siteName: SITE.title,
    title: SITE.title,
    description: SITE.description,
    url: "/",
    images: og ? [{ url: og, width: 1280, height: 720 }] : undefined,
  },
  twitter: {
    card: og ? "summary_large_image" : "summary",
    title: SITE.title,
    description: SITE.description,
    images: og ? [og] : undefined,
  },
};

export const viewport: Viewport = {
  themeColor: "#131c25",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={rec.variable}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
