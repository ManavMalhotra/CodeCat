import React from "react";
import Link from "next/link";
import { Mail, ArrowRight } from "lucide-react";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";

export const metadata = {
  title: "Contact & Support",
  description:
    "How students, parents, and teachers can get help or reach the CodeCat team.",
};

export default function ContactPage() {
  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
  const hasRealEmail =
    supportEmail && !supportEmail.includes("yourdomain.com");

  return (
    <div className="light-marketing min-h-screen flex flex-col">
      <SiteHeader />

      <main id="main-content" className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.1] text-light-text dark:text-surface-text">
          Contact and support
        </h1>
        <p className="mt-4 text-base sm:text-lg text-light-text-secondary dark:text-surface-muted leading-relaxed max-w-[60ch]">
          Need help with course enrollment, account access, or a teaching
          application? Choose the quickest path below.
        </p>

        <div className="mt-10 divide-y divide-light-border dark:divide-surface-border border-y border-light-border dark:border-surface-border">
          <div className="py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="font-display text-xl font-bold text-light-text dark:text-surface-text">
                Support email
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
                {hasRealEmail
                  ? "Write to our team directly for parent, student, or technical questions."
                  : "Signed-in students and teachers can reach the CodeCat team through their account support workflow while a public support inbox is finalized."}
              </p>
            </div>
            {hasRealEmail && (
              <a
                href={`mailto:${supportEmail}`}
                className="btn-primary px-6 py-3 shrink-0"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>{supportEmail}</span>
              </a>
            )}
          </div>

          <div className="py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="font-display text-xl font-bold text-light-text dark:text-surface-text">
                Interested in teaching on CodeCat?
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
                Send your subjects, background, and teaching style straight to
                our admin review queue.
              </p>
            </div>
            <Link href="/teach" className="btn-secondary px-6 py-3 shrink-0">
              <span>Apply to Teach</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="font-display text-xl font-bold text-light-text dark:text-surface-text">
                Password or sign-in trouble
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
                Request a password reset email anytime through Firebase
                Authentication.
              </p>
            </div>
            <Link
              href="/forgot-password"
              className="btn-secondary px-6 py-3 shrink-0"
            >
              Reset Password
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
