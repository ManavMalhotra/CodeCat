import React from "react";
import Link from "next/link";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import CourseCatalogClient from "@/components/marketing/CourseCatalogClient";
import { COURSES, TRACKS } from "@/data/courses";

export const metadata = {
  title: "Courses",
  description:
    "Explore CodeCat's KG–12 School Core subjects and Coding & CS Foundations tracks with live classes, structured modules, quizzes, and assignments.",
};

export default function CoursesPage() {
  return (
    <div className="light-marketing min-h-screen flex flex-col">
      <SiteHeader />

      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="max-w-2xl mb-10 sm:mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-[#1f1b18]">
            Courses
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#524b45] leading-relaxed">
            Explore coding tracks and core school subjects offered in 1-on-1 and small-group live sessions.
          </p>
        </div>

        <CourseCatalogClient courses={COURSES} tracks={TRACKS} />

        <div className="mt-16 rounded-[24px] bg-[#fff0e5] p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold text-[#1f1b18]">
              Not sure where to start?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#524b45] leading-relaxed">
              Book a free 30-minute live intro session so a mentor can recommend the right starting track.
            </p>
          </div>
          <Link href="/book-free-class" className="btn-primary px-6 py-3 shrink-0">
            Book a free class
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
