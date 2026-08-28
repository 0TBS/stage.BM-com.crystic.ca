import type { Metadata } from "next";
import Link from "next/link";

import { ServiceIcon, type IconName } from "@/components/marks";
import { process, services } from "@/content/site";

export const metadata: Metadata = { title: "Services" };

export default function ServicesPage() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-6 pt-16 pb-12 lg:pt-24">
        <p className="eyebrow">Services</p>
        <h1 className="mt-5 max-w-3xl text-4xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
          What BM does, in placeholder form.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted">
          Each entry below is standing in for a real service description. The
          lengths vary on purpose, so the layout is being judged against uneven
          copy rather than tidy filler.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <ul className="divide-y divide-line border-y border-line">
          {services.map((service) => (
            <li
              key={service.slug}
              id={service.slug}
              className="grid gap-6 py-10 md:grid-cols-[auto_1fr_1fr] md:gap-10"
            >
              <span className="text-accent md:pt-1">
                <ServiceIcon name={service.slug as IconName} />
              </span>
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">
                  {service.title}
                </h2>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-muted">
                  {service.summary}
                </p>
              </div>
              <ul className="space-y-2.5 text-sm text-ink-muted md:pt-2">
                {service.points.map((point) => (
                  <li key={point} className="flex gap-2.5">
                    <span aria-hidden="true" className="text-accent">
                      —
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line bg-paper-sunken">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="eyebrow">How the work runs</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {process.map((stage) => (
              <li key={stage.step}>
                <span className="font-mono text-sm text-accent">
                  {stage.step}
                </span>
                <h3 className="mt-3 text-lg font-semibold tracking-tight">
                  {stage.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {stage.body}
                </p>
              </li>
            ))}
          </ol>

          <Link
            href="/contact"
            className="mt-12 inline-block rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper transition-colors hover:bg-accent-strong"
          >
            Start a conversation
          </Link>
        </div>
      </section>
    </>
  );
}
