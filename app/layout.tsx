import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { SiteFooter, SiteHeader, StagingBanner } from "@/components/site-chrome";
import { site } from "@/content/site";

import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: `${site.name} — staging preview`,
    template: `%s — ${site.name} staging`,
  },
  description: site.description,
  // Third of the three noindex signals, alongside the X-Robots-Tag header in
  // next.config.ts and app/robots.ts. A crawler ignoring one still meets the
  // others.
  robots: { index: false, follow: false, nocache: true },
};

// Typed explicitly rather than through Next's generated `LayoutProps` global:
// that type only exists once `next build` has written .next/types, which makes
// a clean-checkout `npm run typecheck` fail before the first build.
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-paper"
        >
          Skip to content
        </a>
        <StagingBanner />
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
