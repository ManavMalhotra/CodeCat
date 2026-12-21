import React from "react";
import Link from "next/link";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";

export const metadata = {
  title: "Page Not Found",
};

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-light-bg text-light-text dark:bg-surface dark:text-surface-text">
      <SiteHeader />
      <main id="main-content" className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="max-w-lg text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-light-text dark:text-surface-text">
            We could not find that page
          </h1>
          <p className="mt-4 text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
            The link may have moved or been typed incorrectly. Head back home or
            browse the available courses.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3.5">
            <Link href="/" className="btn-primary px-6 py-3">
              Go Home
            </Link>
            <Link href="/courses" className="btn-secondary px-6 py-3">
              Browse Courses
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
