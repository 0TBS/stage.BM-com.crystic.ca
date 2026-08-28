/**
 * All artwork on the site is drawn here as inline SVG.
 *
 * Deliberate: with no Figma file and no client photography, vector marks keep
 * the design honest — nothing is standing in for an image that will later be
 * swapped for something of a different weight. It also means the site ships no
 * raster assets, so it does not depend on the image host, which cannot be
 * attached at this hostname (see .factory/state.json, blocked).
 */

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 ${className}`}
      aria-label="BM"
    >
      <svg
        width="30"
        height="30"
        viewBox="0 0 30 30"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* The hero's arc motif at badge size. Letterforms this small turned to
            mush, and the wordmark beside it already says BM. */}
        <rect width="30" height="30" rx="8" fill="var(--ink)" />
        <path
          d="M8 15a7 7 0 0 1 7-7"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.75"
          strokeLinecap="round"
        />
        <path
          d="M11.5 15a3.5 3.5 0 0 0 3.5 3.5"
          fill="none"
          stroke="var(--paper)"
          strokeWidth="2.25"
          strokeLinecap="round"
        />
        <circle cx="21" cy="21" r="2" fill="var(--accent)" />
      </svg>
      <span className="text-[17px] font-semibold tracking-tight">BM</span>
    </span>
  );
}

/** The hero composition: concentric arcs over a dot grid. Decorative. */
export function HeroFigure({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 420"
      className={className}
      role="presentation"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="dots"
          width="18"
          height="18"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1.5" cy="1.5" r="1.5" fill="var(--line)" />
        </pattern>
        <linearGradient id="arc" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--accent)" />
          <stop offset="100%" stopColor="var(--accent-strong)" />
        </linearGradient>
      </defs>

      <rect width="420" height="420" fill="url(#dots)" />
      <circle cx="210" cy="210" r="150" fill="var(--paper-raised)" />
      <circle
        cx="210"
        cy="210"
        r="150"
        fill="none"
        stroke="var(--line)"
        strokeWidth="1"
      />
      <path
        d="M60 210a150 150 0 0 1 150-150"
        fill="none"
        stroke="url(#arc)"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M105 210a105 105 0 0 0 105 105"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <circle cx="210" cy="210" r="42" fill="var(--accent-wash)" />
      <circle cx="210" cy="210" r="8" fill="var(--accent)" />
    </svg>
  );
}

const icons = {
  strategy: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4" />
    </>
  ),
  identity: (
    <>
      <path d="M4 19V7.5L12 3l8 4.5V19" />
      <path d="M4 19h16" />
      <path d="M9.5 19v-6h5v6" />
    </>
  ),
  build: (
    <>
      <path d="M3 17.5 9 11l3.5 3.5L21 6" />
      <path d="M15.5 6H21v5.5" />
      <path d="M3 21h18" />
    </>
  ),
} as const;

export type IconName = keyof typeof icons;

export function ServiceIcon({ name }: { name: IconName }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}
