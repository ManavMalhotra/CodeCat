import React from "react";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";

export const metadata = {
  title: "Terms of Service",
  description: "Draft terms of service overview for CodeCat students, parents, and teachers.",
};

export default function TermsPage() {
  return (
    <div className="light-marketing min-h-screen flex flex-col">
      <SiteHeader />

      <main id="main-content" className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div>
          <h1 className="text-4xl font-bold tracking-[-0.03em] text-light-text dark:text-surface-text">
            Terms of Service
          </h1>
          <p className="mt-3 text-sm text-light-text-secondary dark:text-surface-muted">
            Baseline draft — have legal counsel review and finalize these terms
            before accepting live enrollments or payments.
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-2xl font-bold">Using CodeCat</h2>
          <p className="text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
            Students, parents, and teachers agree to provide accurate account
            information, keep sign-in credentials secure, and behave respectfully
            during live classes and coursework exchanges.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-bold">Teacher access and approvals</h2>
          <p className="text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
            Submitting a teaching application does not guarantee approval.
            Platform administrators review requests before enabling teacher
            dashboards, scheduling, and course management tools.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-bold">Platform availability</h2>
          <p className="text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
            Features described as planned (such as AI-assisted practice) are not
            part of the current service until formally released.
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
