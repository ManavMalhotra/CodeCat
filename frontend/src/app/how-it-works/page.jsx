import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import OptionalPhotoFrame from "@/components/media/OptionalPhotoFrame";
import { siteImages } from "@/data/siteImages";
import { resolvePublicImage } from "@/lib/publicImage";

export const metadata = {
  title: "How It Works",
  description:
    "See how live interactive classes, self-paced modules, quizzes, assignments, and teacher approvals connect inside CodeCat.",
};

const STUDENT_STEPS = [
  {
    number: "01",
    title: "Create a student account",
    detail:
      "Sign up with your name and email address to open your CodeCat student dashboard.",
  },
  {
    number: "02",
    title: "Browse courses and request enrollment",
    detail:
      "Review available School Core and Coding & CS courses, then enroll or submit an enrollment request for admin confirmation.",
  },
  {
    number: "03",
    title: "Attend scheduled live classes",
    detail:
      "Join live sessions published by your teacher directly from your Classes schedule.",
  },
  {
    number: "04",
    title: "Continue with lessons, quizzes, and assignments",
    detail:
      "Work through ordered video lessons and PDF notes, complete practice checks, upload assignments, and track lesson progress.",
  },
];

const TEACHER_STEPS = [
  {
    number: "01",
    title: "Submit a teaching application",
    detail:
      "Share your contact details, subjects, experience, and teaching approach through the Teach on CodeCat form.",
  },
  {
    number: "02",
    title: "Admin review and account approval",
    detail:
      "Platform administrators review each request before provisioning teacher access so learners meet vetted educators.",
  },
  {
    number: "03",
    title: "Publish availability and schedule classes",
    detail:
      "Set open teaching slots and keep upcoming live class sessions organized in one schedule.",
  },
  {
    number: "04",
    title: "Manage curriculum and student work",
    detail:
      "Structure modules, add video and PDF lessons, post quizzes and assignments, and follow learner progress.",
  },
];

export default function HowItWorksPage() {
  const livePhoto = resolvePublicImage(siteImages.heroMaker.src);

  return (
    <div className="light-marketing min-h-screen flex flex-col">
      <SiteHeader />

      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16 lg:space-y-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className={livePhoto ? "lg:col-span-6" : "lg:col-span-8"}>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.1] text-light-text dark:text-surface-text">
              How CodeCat works
            </h1>
            <p className="mt-4 text-base sm:text-lg text-light-text-secondary dark:text-surface-muted leading-relaxed max-w-[60ch]">
              Every course connects scheduled live classes with ordered
              self-paced modules, PDF notes, quizzes, and assignments, so
              students, parents, and teachers stay on the same page.
            </p>
            <div className="mt-7 flex flex-wrap gap-3.5">
              <Link href="/book-free-class" className="btn-primary px-6 py-3">
                Book a free class
              </Link>
              <Link href="/courses" className="btn-secondary px-6 py-3">
                Explore courses
              </Link>
            </div>
          </div>

          {livePhoto && (
            <div className="lg:col-span-6">
              <OptionalPhotoFrame
                imageSrc={livePhoto}
                alt={siteImages.heroMaker.alt}
                aspect="aspect-[16/9]"
              />
            </div>
          )}
        </div>

        <section
          aria-labelledby="student-journey-heading"
          className="rounded-2xl bg-[#faf7f2] border border-[#1f1b18]/10 px-6 py-10 sm:px-10 sm:py-14"
        >
          <h2
            id="student-journey-heading"
            className="text-2xl sm:text-3xl font-bold text-light-text dark:text-surface-text mb-8"
          >
            For students and parents
          </h2>
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
            {STUDENT_STEPS.map((step) => (
              <li
                key={step.number}
                className="pt-5 border-t border-light-border dark:border-surface-border"
              >
                <span className="font-display font-bold text-xl text-brand-600 dark:text-brand-300 tabular-nums">
                  {step.number}
                </span>
                <h3 className="mt-2 font-display text-lg font-bold text-light-text dark:text-surface-text">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm sm:text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
                  {step.detail}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="teacher-journey-heading"
          className="rounded-2xl bg-[#163029] text-[#faf7f2] px-6 py-10 sm:px-10 sm:py-14 [&_h2]:text-[#faf7f2] [&_h3]:text-[#faf7f2] [&_p]:text-[#d5e0da] [&_span]:text-[#f3ab70] [&_li]:border-white/15"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <h2
              id="teacher-journey-heading"
              className="text-2xl sm:text-3xl font-bold text-light-text dark:text-surface-text"
            >
              For teachers
            </h2>
            <Link
              href="/teach"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 dark:text-brand-300 hover:underline"
            >
              <span>Apply to teach</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
            {TEACHER_STEPS.map((step) => (
              <li
                key={step.number}
                className="pt-5 border-t border-light-border dark:border-surface-border"
              >
                <span className="font-display font-bold text-xl text-brand-600 dark:text-brand-300 tabular-nums">
                  {step.number}
                </span>
                <h3 className="mt-2 font-display text-lg font-bold text-light-text dark:text-surface-text">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm sm:text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
                  {step.detail}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section className="max-w-2xl">
          <h2 className="text-2xl font-bold text-light-text dark:text-surface-text">
            What is still on our roadmap
          </h2>
          <p className="mt-3 text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
            AI-assisted practice and integrated online payments are planned for
            future updates and are not active right now. Today, CodeCat focuses
            on reliable live classes, structured course modules, quizzes,
            assignments, progress tracking, and approval workflows.
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
