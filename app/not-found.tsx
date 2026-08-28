import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-2xl px-6 py-32 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-5 text-4xl font-semibold tracking-[-0.03em] text-balance">
        That page is not part of the preview.
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-ink-muted">
        The staging site has four pages. Everything else is either not built yet
        or was never here.
      </p>
      <Link
        href="/"
        className="mt-8 inline-block rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper transition-colors hover:bg-accent-strong"
      >
        Back to the home page
      </Link>
    </section>
  );
}
