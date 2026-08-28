/**
 * Every word of copy on the staging site.
 *
 * PLACEHOLDER CONTENT. This is a staging host for BM to review layout,
 * typography and structure before their own domain exists. Names, figures,
 * quotes and contact details here are invented and are marked as such on the
 * page. No BM production data belongs on this host.
 *
 * Content lives in the repository rather than the database: the site has no
 * admin login, which is the condition build-phases.md gives for the `railway`
 * profile. Replacing this file is how the copy changes, through a deploy.
 */

export const site = {
  name: "BM",
  wordmark: "BM",
  tagline: "Placeholder tagline — a considered approach to considered work.",
  description:
    "Staging preview for BM. Structure, typography and layout are real; every name, number and quotation is placeholder content.",
  email: "hello@example.com",
  phone: "+1 (555) 0100",
  address: ["1 Placeholder Street", "Sample District", "Toronto, ON M0M 0M0"],
} as const;

export const nav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/contact", label: "Contact" },
] as const;

export const hero = {
  eyebrow: "Placeholder positioning line",
  headline: "Work that holds up when someone looks closely.",
  sub: "This is placeholder copy standing in for BM's own words. It is written to the length real copy will run, so the layout is being reviewed at the size it will actually be used.",
  primaryCta: { href: "/contact", label: "Start a conversation" },
  secondaryCta: { href: "/services", label: "See what we do" },
} as const;

export const stats = [
  { value: "00", label: "Placeholder metric" },
  { value: "00", label: "Second sample figure" },
  { value: "00", label: "Third sample figure" },
] as const;

export const services = [
  {
    slug: "strategy",
    title: "Strategy",
    summary:
      "Placeholder description of the first service. Two sentences, because that is roughly what the real copy will need. The card grows with the text rather than clipping it.",
    points: [
      "Sample deliverable one",
      "Sample deliverable two",
      "Sample deliverable three",
    ],
  },
  {
    slug: "identity",
    title: "Identity",
    summary:
      "Placeholder description of the second service, deliberately a different length from the first so the grid can be checked against uneven content.",
    points: ["Sample deliverable one", "Sample deliverable two"],
  },
  {
    slug: "build",
    title: "Build",
    summary:
      "Placeholder description of the third service. Long enough to wrap onto several lines on a narrow screen, which is where card layouts usually come apart.",
    points: [
      "Sample deliverable one",
      "Sample deliverable two",
      "Sample deliverable three",
      "Sample deliverable four",
    ],
  },
] as const;

export const process = [
  {
    step: "01",
    title: "Listen",
    body: "Placeholder description of the first stage of the process.",
  },
  {
    step: "02",
    title: "Frame",
    body: "Placeholder description of the second stage, a little longer than the first.",
  },
  {
    step: "03",
    title: "Make",
    body: "Placeholder description of the third stage of the process.",
  },
  {
    step: "04",
    title: "Hand over",
    body: "Placeholder description of the final stage, covering what the client receives.",
  },
] as const;

export const testimonial = {
  quote:
    "Placeholder quotation standing in for a real client testimonial. It is not attributed to a real person and should be replaced before this site goes anywhere near a live domain.",
  attribution: "Placeholder Name, Sample Company",
} as const;

export const about = {
  eyebrow: "About",
  headline: "A short placeholder introduction to BM.",
  body: [
    "This paragraph is placeholder text. It exists so the measure, leading and paragraph spacing can be judged at a realistic length rather than against a single line of filler.",
    "A second paragraph, because body copy almost never arrives as one block. The spacing between paragraphs is part of what is being reviewed here.",
    "A third and shorter one.",
  ],
  values: [
    {
      title: "First value",
      body: "Placeholder supporting sentence for the first value.",
    },
    {
      title: "Second value",
      body: "Placeholder supporting sentence for the second value.",
    },
    {
      title: "Third value",
      body: "Placeholder supporting sentence for the third value.",
    },
  ],
} as const;
