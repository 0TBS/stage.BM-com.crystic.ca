import Link from "next/link";

import { HeroFigure, ServiceIcon, type IconName } from "@/components/marks";
import { hero, process, services, stats, testimonial } from "@/content/site";

export default function HomePage() {
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pt-16 pb-20 lg:grid-cols-[1.1fr_0.9fr] lg:pt-24">
        <div>
          <p className="eyebrow">{hero.eyebrow}</p>
          <h1 className="mt-5 text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance sm:text-5xl lg:text-6xl">
            {hero.headline}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted">
            {hero.sub}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href={hero.primaryCta.href}
              className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper transition-colors hover:bg-accent-strong"
            >
              {hero.primaryCta.label}
            </Link>
            <Link
              href={hero.secondaryCta.href}
              className="rounded-full border border-line px-6 py-3 text-sm font-medium transition-colors hover:bg-paper-sunken"
            >
              {hero.secondaryCta.label}
            </Link>
          </div>
        </div>

        <HeroFigure className="mx-auto w-full max-w-[420px]" />
      </section>

      <section className="border-y border-line bg-paper-sunken">
        <dl className="mx-auto grid max-w-6xl gap-8 px-6 py-12 sm:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt className="eyebrow">{stat.label}</dt>
              <dd className="mt-2 text-4xl font-semibold tracking-tight">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <p className="eyebrow">Services</p>
        <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-[-0.02em] text-balance sm:text-4xl">
          Three placeholder service lines, shown as they will be laid out.
        </h2>

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {services.map((service) => (
            <li
              key={service.slug}
              className="flex flex-col rounded-card border border-line bg-paper-raised p-7"
            >
              <span className="text-accent">
                <ServiceIcon name={service.slug as IconName} />
              </span>
              <h3 className="mt-5 text-xl font-semibold tracking-tight">
                {service.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                {service.summary}
              </p>
              <ul className="mt-5 space-y-2 border-t border-line pt-5 text-sm text-ink-muted">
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

      <section className="border-y border-line bg-paper-sunken">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <p className="eyebrow">Process</p>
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
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <blockquote className="text-2xl leading-snug font-medium tracking-[-0.01em] text-balance sm:text-3xl">
          “{testimonial.quote}”
        </blockquote>
        <p className="mt-6 text-sm text-ink-faint">
          {testimonial.attribution}
        </p>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-6 py-16 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="max-w-lg text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">
            Ready to talk about the real version of this page?
          </h2>
          <Link
            href="/contact"
            className="shrink-0 rounded-full bg-accent px-6 py-3 text-sm font-medium text-paper transition-colors hover:bg-accent-strong"
          >
            Start a conversation
          </Link>
        </div>
      </section>
    </>
  );
}
