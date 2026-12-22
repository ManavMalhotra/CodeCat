import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import { COURSES, TRACKS, getCourseBySlug } from "@/data/courses";

export function generateStaticParams() {
  return COURSES.map((course) => ({ slug: course.slug }));
}

export function generateMetadata({ params }) {
  const course = getCourseBySlug(params.slug);
  if (!course) return { title: "Course not found" };
  return {
    title: course.title,
    description: course.summary,
    alternates: {
      canonical: `/courses/${course.slug}`,
    },
    openGraph: {
      title: `${course.title} | CodeCat`,
      description: course.summary,
      url: `https://www.codecatjunior.com/courses/${course.slug}`,
      type: "website",
    },
  };
}

export default function CourseDetailPage({ params }) {
  const course = getCourseBySlug(params.slug);
  if (!course) notFound();

  const track = TRACKS.find((t) => t.id === course.track);
  const related = COURSES.filter(
    (c) => c.track === course.track && c.slug !== course.slug
  ).slice(0, 3);

  const courseSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Course",
        name: course.title,
        description: course.summary,
        educationalLevel: course.level,
        provider: {
          "@type": "EducationalOrganization",
          name: "CodeCat",
          sameAs: "https://www.codecatjunior.com",
        },
        url: `https://www.codecatjunior.com/courses/${course.slug}`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://www.codecatjunior.com",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Courses",
            item: "https://www.codecatjunior.com/courses",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: course.title,
            item: `https://www.codecatjunior.com/courses/${course.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="light-marketing min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema) }}
      />
      <SiteHeader />

      <main id="main-content" className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <Link
          href="/courses"
          className="inline-flex items-center gap-2 text-sm font-medium text-light-text-secondary dark:text-surface-muted hover:text-brand-600 dark:hover:text-brand-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to all courses</span>
        </Link>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.1] text-light-text dark:text-surface-text">
              {course.title}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-light-text-secondary dark:text-surface-muted leading-relaxed">
              {course.summary}
            </p>

            <h2 className="mt-10 text-2xl font-bold text-light-text dark:text-surface-text">
              What learners cover
            </h2>
            <ul className="mt-4 divide-y divide-light-border dark:divide-surface-border border-y border-light-border dark:border-surface-border">
              {course.topics.map((topic) => (
                <li key={topic} className="py-4 flex items-start gap-3">
                  <Check
                    className="w-5 h-5 mt-0.5 text-brand-600 dark:text-brand-300 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-base text-light-text dark:text-surface-text">
                    {topic}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <aside className="lg:col-span-5 rounded-2xl bg-[#faf7f2] border border-[#1f1b18]/10 p-7 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-light-text-secondary dark:text-surface-muted">
                Track
              </p>
              <p className="mt-1 font-display font-bold text-lg text-light-text dark:text-surface-text">
                {track?.title}
              </p>
            </div>
            <div className="pt-4 border-t border-light-border dark:border-surface-border">
              <p className="text-xs font-semibold uppercase tracking-wide text-light-text-secondary dark:text-surface-muted">
                Suggested stage
              </p>
              <p className="mt-1 text-base text-light-text dark:text-surface-text">
                {course.level}
              </p>
            </div>
            <div className="pt-4 border-t border-light-border dark:border-surface-border">
              <p className="text-xs font-semibold uppercase tracking-wide text-light-text-secondary dark:text-surface-muted">
                Format
              </p>
              <p className="mt-1 text-sm sm:text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
                {course.format}
              </p>
            </div>

            <div className="pt-2 space-y-3">
              <Link
                href={`/book-free-class?track=${encodeURIComponent(course.slug)}`}
                className="btn-primary w-full py-3"
              >
                Book a free class
              </Link>
              <Link href="/how-it-works" className="btn-secondary w-full py-3">
                How enrollment works
              </Link>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-16 pt-12 border-t border-light-border dark:border-surface-border">
            <h2 className="text-2xl font-bold text-light-text dark:text-surface-text mb-6">
              More in {track?.title}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/courses/${item.slug}`}
                  className="group rounded-2xl border border-light-border dark:border-surface-border bg-light-card dark:bg-surface-card p-6 hover:bg-band-peach/50 dark:hover:bg-surface-hover transition-colors flex flex-col justify-between gap-4"
                >
                  <div>
                    <h3 className="font-display font-bold text-lg text-light-text dark:text-surface-text group-hover:text-brand-600 dark:group-hover:text-brand-300">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-light-text-secondary dark:text-surface-muted leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 dark:text-brand-300">
                    <span>View syllabus</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
