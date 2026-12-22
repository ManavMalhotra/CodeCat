import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, CalendarCheck2, BookOpenCheck } from "lucide-react";

function getInitials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

const VETTING_STEPS = [
  {
    id: "apply",
    tone: "bg-band-peach",
    icon: BookOpenCheck,
    title: "Subject & background review",
    detail:
      "Applicants share their teaching subjects, grade experience, and a short introduction through the educator application.",
  },
  {
    id: "approve",
    tone: "bg-band-sky",
    icon: ShieldCheck,
    title: "Manual admin approval",
    detail:
      "Platform admins review every application before unlocking teacher scheduling, live classes, or student enrollments.",
  },
  {
    id: "publish",
    tone: "bg-band-sage",
    icon: CalendarCheck2,
    title: "Verified profiles published later",
    detail:
      "Real teacher portraits and approved quotes appear here once founding educators begin hosting cohorts. We never use placeholders.",
  },
];

export default function TeacherReviews({
  reviews = [],
  heading = "Meet the educators",
  compact = false,
}) {
  const verifiedReviews = reviews.filter(
    (item) => item && item.verified && item.name && item.quote
  );

  if (verifiedReviews.length === 0) {
    return (
      <div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-[clamp(1.875rem,3vw,2.5rem)] font-semibold tracking-[-0.025em] leading-[1.15] text-light-text dark:text-surface-text">
              {heading === "Meet the educators"
                ? "How we review founding educators"
                : heading}
            </h2>
            <p className="mt-2.5 text-base text-light-text-secondary dark:text-surface-muted max-w-[56ch]">
              We are currently onboarding founding teachers. Educator quotes and portraits will publish here only after they are verified.
            </p>
          </div>
          <Link
            href="/teach"
            className="group inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-brand-700 dark:text-brand-300 hover:underline shrink-0"
          >
            <span>Apply to teach</span>
            <ArrowRight
              className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {VETTING_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className={`rounded-2xl border border-light-text/10 dark:border-white/12 ${item.tone} p-6 sm:p-7 flex flex-col gap-3`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className="w-5 h-5 text-brand-700 dark:text-brand-300 shrink-0"
                    aria-hidden="true"
                  />
                  <h3 className="font-display text-[19px] font-semibold tracking-[-0.015em] leading-[1.3] text-light-text dark:text-surface-text">
                    {item.title}
                  </h3>
                </div>
                <p className="text-sm text-light-text-secondary dark:text-surface-muted leading-relaxed">
                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>

        {!compact && (
          <p className="mt-5 text-xs text-light-text-secondary dark:text-surface-muted">
            Teacher profiles are intentionally omitted until approved educators join and share real quotes.
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-[clamp(1.875rem,3vw,2.5rem)] font-semibold tracking-[-0.025em] leading-[1.15] text-light-text dark:text-surface-text">
            {heading}
          </h2>
          <p className="mt-2.5 text-base text-light-text-secondary dark:text-surface-muted max-w-[54ch]">
            Reflections shared directly by approved educators teaching on CodeCat.
          </p>
        </div>
        {compact && (
          <Link
            href="/teachers"
            className="group inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-brand-700 dark:text-brand-300 hover:underline shrink-0"
          >
            <span>All teachers</span>
            <ArrowRight
              className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {verifiedReviews.map((review, index) => {
          const tones = ["bg-band-peach", "bg-band-sky", "bg-band-sage"];
          const tone = tones[index % tones.length];

          return (
            <figure
              key={review.id}
              className={`rounded-2xl border border-light-text/10 dark:border-white/12 ${tone} p-6 sm:p-7 flex flex-col justify-between gap-6`}
            >
              <blockquote className="text-base text-light-text dark:text-surface-text leading-relaxed">
                “{review.quote}”
              </blockquote>

              <figcaption className="flex items-center gap-4 pt-4 border-t border-light-text/10 dark:border-white/12">
                <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-white dark:bg-surface border border-light-text/10 dark:border-white/10 shrink-0">
                  {review.photoSrc ? (
                    <Image
                      src={review.photoSrc}
                      alt={review.photoAlt || `Portrait of ${review.name}`}
                      fill
                      sizes="56px"
                      className="object-cover object-top dark:brightness-[0.86]"
                    />
                  ) : (
                    <span className="w-full h-full flex items-center justify-center font-display font-bold text-base text-brand-700 dark:text-brand-300">
                      {getInitials(review.name)}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-display font-bold text-sm text-light-text dark:text-surface-text truncate">
                    {review.name}
                  </p>
                  <p className="text-xs text-light-text-secondary dark:text-surface-muted truncate">
                    {review.role}
                    {review.grades ? ` · ${review.grades}` : ""}
                  </p>
                </div>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </div>
  );
}
