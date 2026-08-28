import type { Metadata } from "next";

import { ContactForm } from "@/components/contact-form";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <section className="mx-auto grid max-w-6xl gap-14 px-6 pt-16 pb-24 lg:grid-cols-[0.9fr_1.1fr] lg:pt-24">
      <div>
        <p className="eyebrow">Contact</p>
        <h1 className="mt-5 text-4xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
          Tell us what you are working on.
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-muted">
          The form works: a message written here is validated on the server and
          stored in the staging database. Nothing is emailed, and nobody at BM
          receives it.
        </p>

        <dl className="mt-10 space-y-5 border-t border-line pt-8 text-sm">
          <div>
            <dt className="eyebrow">Placeholder email</dt>
            <dd className="mt-1.5 text-ink-muted">{site.email}</dd>
          </div>
          <div>
            <dt className="eyebrow">Placeholder phone</dt>
            <dd className="mt-1.5 text-ink-muted">{site.phone}</dd>
          </div>
          <div>
            <dt className="eyebrow">Placeholder address</dt>
            <dd className="mt-1.5 space-y-0.5 text-ink-muted">
              {site.address.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </dd>
          </div>
        </dl>
      </div>

      <div className="rounded-card border border-line bg-paper-raised p-7 sm:p-9">
        <ContactForm />
      </div>
    </section>
  );
}
