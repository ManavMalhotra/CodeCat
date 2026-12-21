"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const FILTERS = [
  { id: "all", label: "All Tracks" },
  { id: "coding-cs", label: "Coding, AI & Tinkering" },
  { id: "school-core", label: "KG–12 School Core" },
];

export default function CourseCatalogClient({ courses, tracks }) {
  const [selected, setSelected] = useState("all");

  const visibleTracks =
    selected === "all" ? tracks : tracks.filter((t) => t.id === selected);

  return (
    <div>
      <div
        role="tablist"
        aria-label="Filter courses by track"
        className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-[#faf7f2] border border-[#1f1b18]/12 mb-10"
      >
        {FILTERS.map((filter) => {
          const isSelected = selected === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelected(filter.id)}
              className={`relative inline-flex min-h-[44px] items-center justify-center px-4 sm:px-5 rounded-lg text-sm font-semibold transition-colors ${
                isSelected
                  ? "text-white"
                  : "text-[#524b45] hover:text-[#1f1b18]"
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="course-filter-pill"
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 rounded-lg bg-[#1f1b18]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{filter.label}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-14">
        {visibleTracks.map((track) => {
          const items = courses.filter((c) => c.track === track.id);
          return (
            <section
              key={track.id}
              aria-labelledby={`track-heading-${track.id}`}
            >
              <div className="max-w-2xl mb-6">
                <h2
                  id={`track-heading-${track.id}`}
                  className="text-2xl sm:text-3xl font-bold text-light-text dark:text-surface-text"
                >
                  {track.title}
                </h2>
                <p className="mt-2 text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
                  {track.summary}
                </p>
              </div>

              <div className="divide-y divide-light-border dark:divide-surface-border border-y border-light-border dark:border-surface-border">
                {items.map((course) => (
                  <Link
                    key={course.slug}
                    href={`/courses/${course.slug}`}
                    className="group py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-band-peach/60 dark:hover:bg-surface-hover px-3 -mx-3 rounded-xl transition-colors"
                  >
                    <div className="max-w-2xl">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h3 className="font-display font-bold text-lg text-light-text dark:text-surface-text group-hover:text-brand-600 dark:group-hover:text-brand-300 transition-colors">
                          {course.title}
                        </h3>
                        <span className="text-sm text-light-text-secondary dark:text-surface-muted">
                          {course.level}
                        </span>
                      </div>
                      <p className="mt-1 text-sm sm:text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
                        {course.summary}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 dark:text-brand-300 shrink-0">
                      <span>View syllabus</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
