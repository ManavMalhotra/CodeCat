import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CodeCatLogo } from "@/components/brand/CodeCatLogo";
import BookFreeClassForm from "@/components/BookFreeClassForm";
import { resolveInitialTrack } from "@/lib/trialBooking";

export const metadata = {
  title: "Book a Free Class",
  description:
    "Schedule a free 30-minute live coding intro session (1-on-1 or max 5) matched to your child's age and time zone.",
};

const INTRO_STEPS = [
  {
    step: "01",
    title: "Level check",
    body: "We match pace and starting concepts to your child's age, with no prior coding required.",
  },
  {
    step: "02",
    title: "Live mini build",
    body: "Hands-on practice with a practicing engineer during the session, not a sales pitch.",
  },
  {
    step: "03",
    title: "Written grade & track plan",
    body: "You receive a short note with the recommended track, cohort size, and weekly options.",
  },
];

export default function BookFreeClassPage({ searchParams }) {
  const defaultTrack = resolveInitialTrack(searchParams?.track);

  return (
    <div className="light-marketing min-h-screen">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 sm:px-6 py-5">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
          aria-label="CodeCat home"
        >
          <CodeCatLogo size={32} />
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-sm font-medium text-[#5c4d40] transition hover:text-[#1f1b18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to home</span>
        </Link>
      </header>

      <main
        id="main-content"
        className="mx-auto grid max-w-5xl grid-cols-1 gap-10 px-4 sm:px-6 pt-4 pb-16 lg:grid-cols-[1fr_1.18fr] lg:items-start"
      >
        <div className="lg:sticky lg:top-10 lg:pr-4">
          <h1 className="font-display text-balance text-[clamp(2rem,4vw,2.65rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#1f1b18]">
            Book a free 30-minute intro class
          </h1>
          <p className="mt-3 text-pretty text-[16px] leading-[1.6] text-[#5c4d40]">
            Meet a practicing engineer live in a 1-on-1 or small intro group (max 5), matched to US, UK, UAE, Singapore, or India time zones.
          </p>

          <ol className="mt-8 space-y-5 border-t border-[#1f1b18]/10 pt-6">
            {INTRO_STEPS.map((item) => (
              <li key={item.step} className="flex gap-3.5">
                <span className="mt-0.5 font-mono text-xs font-medium text-brand-700 tabular-nums">
                  {item.step}
                </span>
                <div>
                  <h2 className="font-sans text-[15px] font-semibold tracking-normal leading-snug text-[#1f1b18]">
                    {item.title}
                  </h2>
                  <p className="mt-0.5 text-sm leading-relaxed text-[#5c4d40]">
                    {item.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <BookFreeClassForm defaultTrack={defaultTrack} />
      </main>
    </div>
  );
}
