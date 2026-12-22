import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Jersey_10, Jersey_15, Jersey_25 } from "next/font/google";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import "./globals.css";

// Jersey 25 : titres. Jersey 15 : sous-titres et chiffres. Jersey 10 : boutons et menus.
const jersey25 = Jersey_25({ variable: "--font-jersey-25", subsets: ["latin"], weight: "400" });
const jersey15 = Jersey_15({ variable: "--font-jersey-15", subsets: ["latin"], weight: "400" });
const jersey10 = Jersey_10({ variable: "--font-jersey-10", subsets: ["latin"], weight: "400" });
// DotGothic16 : texte et code. En local, car la version Google embarque aussi des milliers de caractères japonais.
const dotGothic = localFont({ variable: "--font-dotgothic", src: "./fonts/DotGothic16-latin.woff2", weight: "400" });

// Share card defaults (pages override them with their own pageMetadata). No canonical here:
// it would leak to pages that don't set one, like the 404.
const { openGraph, twitter } = pageMetadata({ description: site.description, path: "/" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} - ${site.role}`,
    template: `%s - ${site.name}`,
  },
  description: site.description,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  // Indexing is the default; only widen Google's previews. (An explicit "index" here would
  // contradict the "noindex" Next adds on the 404.)
  robots: { googleBot: { "max-image-preview": "large", "max-snippet": -1 } },
  openGraph,
  twitter,
};

export const viewport: Viewport = {
  themeColor: "#10271d",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" data-scroll-behavior="smooth" className={`${jersey25.variable} ${jersey15.variable} ${jersey10.variable} ${dotGothic.variable}`}>
      <body>
        <a
          href="#contenu"
          className="btn sr-only focus:not-sr-only focus:fixed focus:top-16 focus:left-4 focus:z-50"
        >
          Aller au contenu
        </a>
        <SiteHeader />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
