import React from "react";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";

export const metadata = {
  title: "Privacy Policy",
  description: "Draft privacy overview for CodeCat accounts, coursework, and learner safety.",
};

export default function PrivacyPage() {
  return (
    <div className="light-marketing min-h-screen flex flex-col">
      <SiteHeader />

      <main id="main-content" className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div>
          <h1 className="text-4xl font-bold tracking-[-0.03em] text-light-text dark:text-surface-text">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-light-text-secondary dark:text-surface-muted">
            Baseline draft — have legal counsel review and finalize this policy
            before public launch, especially for KG–12 learner privacy laws in
            your operating regions.
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-2xl font-bold">Information the platform collects</h2>
          <p className="text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
            CodeCat stores account details (name, email, role), course
            enrollments, live class schedules, quiz/assignment submissions, and
            teacher application submissions needed to operate the learning
            platform.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-bold">Services used</h2>
          <p className="text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
            Authentication uses Firebase Authentication. Course data and records
            are stored in Cloud Firestore, and submitted assignment files may be
            uploaded to Firebase Storage or Cloudinary depending on workflow
            configuration.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-bold">Student safety and consent</h2>
          <p className="text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
            Parents or guardians should supervise accounts created for younger
            KG–12 learners. Educator reviews and portraits are published only
            with the educator’s explicit approval.
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
