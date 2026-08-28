import type { Metadata } from "next";

import { about } from "@/content/site";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-6 pt-16 pb-12 lg:pt-24">
        <p className="eyebrow">{about.eyebrow}</p>
        <h1 className="mt-5 max-w-3xl text-4xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
          {about.headline}
        </h1>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 border-t border-line px-6 py-16 lg:grid-cols-[0.8fr_1.2fr]">
        <h2 className="eyebrow lg:pt-2">Placeholder introduction</h2>
        <div className="max-w-2xl space-y-5 text-lg leading-relaxed text-ink-muted">
          {about.body.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-paper-sunken">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="eyebrow">Placeholder values</h2>
          <ul className="mt-10 grid gap-8 sm:grid-cols-3">
            {about.values.map((value) => (
              <li key={value.title}>
                <h3 className="text-lg font-semibold tracking-tight">
                  {value.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {value.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
