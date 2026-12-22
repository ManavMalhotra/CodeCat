import React from "react";
import Link from "next/link";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import FaqAccordion from "@/components/marketing/FaqAccordion";
import { FAQ_GROUPS } from "@/data/faqs";

export const metadata = {
  title: "FAQ",
  description:
    "Clear answers to common questions from parents, students, and teachers using CodeCat.",
  alternates: {
    canonical: "/faq",
  },
};

export default function FaqPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_GROUPS.flatMap((group) =>
      group.items.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      }))
    ),
  };

  return (
    <div className="light-marketing min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <SiteHeader />

      <main id="main-content" className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.1] text-light-text dark:text-surface-text">
            Frequently asked questions
          </h1>
          <p className="mt-4 text-base sm:text-lg text-light-text-secondary dark:text-surface-muted leading-relaxed">
            Straightforward answers about live classes, courses, teacher
            applications, and what is currently live on CodeCat.
          </p>
        </div>

        <div className="space-y-12">
          {FAQ_GROUPS.map((group) => (
            <section key={group.id} aria-labelledby={`faq-group-${group.id}`}>
              <h2
                id={`faq-group-${group.id}`}
                className="text-2xl font-bold text-light-text dark:text-surface-text mb-4"
              >
                {group.title}
              </h2>
              <FaqAccordion items={group.items} />
            </section>
          ))}
        </div>

        <div className="mt-14 rounded-[24px] bg-[#fff0e5] p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-[#1f1b18]">
              Still have a question?
            </h2>
            <p className="mt-1 text-sm text-[#524b45]">
              Book a free intro class or visit our contact page anytime.
            </p>
          </div>
          <Link href="/contact" className="btn-primary px-6 py-3 shrink-0">
            Contact &amp; Support
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
