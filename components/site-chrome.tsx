import Link from "next/link";

import { nav, site } from "@/content/site";

import { Wordmark } from "./marks";

/**
 * Staging is not production, and the difference should be visible on the page
 * rather than only in the URL. This bar is why a reviewer never has to wonder
 * whether the names and figures below it are real.
 */
export function StagingBanner() {
  return (
    <div className="bg-ink text-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-1 px-6 py-2 text-[13px]">
        <span className="rounded-full bg-accent px-2 py-0.5 font-mono text-[10px] font-semibold tracking-widest uppercase">
          Staging
        </span>
        <span className="text-paper/80">
          Preview build for review. All names, figures and quotations are
          placeholder content.
        </span>
      </div>
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4">
        <Link href="/" className="shrink-0">
          <Wordmark />
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-1">
          {nav.slice(1).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-2 text-sm text-ink-muted transition-colors hover:bg-paper-sunken hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/contact"
            className="ml-2 hidden rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-accent-strong sm:inline-block"
          >
            Start a project
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-paper-sunken">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Wordmark />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-muted">
            {site.tagline}
          </p>
        </div>

        <div>
          <h2 className="eyebrow">Pages</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-ink-muted transition-colors hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="eyebrow">Placeholder contact</h2>
          <address className="mt-4 space-y-2 text-sm text-ink-muted not-italic">
            <div>{site.email}</div>
            <div>{site.phone}</div>
            {site.address.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </address>
        </div>
      </div>

      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-6 py-5 text-xs text-ink-faint">
          Staging preview — not indexed, not public, not final. Placeholder
          content throughout.
        </p>
      </div>
    </footer>
  );
}
