"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";

const BAND_TONES = [
  "bg-band-sky",
  "bg-band-peach",
  "bg-band-sage",
];

export default function AgeCurriculumTabs({ ageBands = [], courses = [] }) {
  const [activeId, setActiveId] = useState(ageBands[0]?.id || "explorers");
  const tabRefs = useRef([]);
  const currentBand = ageBands.find((b) => b.id === activeId) || ageBands[0];
  const currentCourses = (currentBand?.courseSlugs || [])
    .map((slug) => courses.find((c) => c.slug === slug))
    .filter(Boolean);

  const handleKeyDown = (e, index) => {
    let nextIndex = null;
    if (e.key === "ArrowRight") {
      nextIndex = (index + 1) % ageBands.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (index - 1 + ageBands.length) % ageBands.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = ageBands.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      setActiveId(ageBands[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h2 className="text-[clamp(1.875rem,3vw,2.5rem)] font-semibold tracking-[-0.025em] leading-[1.15] text-light-text dark:text-surface-text">
            Courses organized by grade level
          </h2>
          <p className="mt-2.5 text-base text-light-text-secondary dark:text-surface-muted max-w-[54ch]">
            Choose a grade stage to compare core school subjects and coding tracks.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter courses by grade level"
          className="inline-flex flex-wrap gap-1 p-1 rounded-xl border border-light-text/15 bg-light-bg-secondary dark:border-white/15 dark:bg-surface-card shrink-0"
        >
          {ageBands.map((band, idx) => {
            const active = band.id === activeId;
            return (
              <button
                key={band.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`grade-tab-${band.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`grade-panel-${band.id}`}
                tabIndex={active ? 0 : -1}
                onClick={() => setActiveId(band.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`relative inline-flex items-center justify-center min-h-[44px] px-4 sm:px-5 rounded-lg text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-1 dark:focus-visible:ring-brand-400 ${
                  active
                    ? "text-white"
                    : "text-light-text-secondary dark:text-surface-muted hover:text-light-text dark:hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="age-band-pill"
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 rounded-lg bg-brand-600"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 tabular-nums whitespace-nowrap">{band.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentBand?.id}
          id={`grade-panel-${currentBand?.id}`}
          role="tabpanel"
          aria-labelledby={`grade-tab-${currentBand?.id}`}
          tabIndex={0}
          initial={{ opacity: 0.92, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0.92, y: -6 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 dark:focus-visible:ring-brand-400"
        >
          <p className="text-sm font-medium text-light-text-secondary dark:text-surface-muted mb-5">
            {currentBand?.subtitle}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {currentCourses.map((course, idx) => (
              <Link
                key={course.slug}
                href={`/courses/${course.slug}`}
                className={`group rounded-2xl border border-light-text/10 dark:border-white/12 ${BAND_TONES[idx % BAND_TONES.length]} p-7 flex flex-col justify-between min-h-[252px] transition duration-200 hover:-translate-y-0.5 hover:border-light-text/25 dark:hover:border-white/25 active:translate-y-0 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 dark:focus-visible:ring-brand-400`}
              >
                <div>
                  <p className="text-xs font-semibold text-brand-700 dark:text-brand-300">
                    {course.level}
                  </p>
                  <h3 className="mt-2 font-display text-[20px] font-semibold tracking-[-0.015em] leading-[1.3] text-light-text dark:text-surface-text">
                    {course.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-light-text-secondary dark:text-surface-muted leading-relaxed">
                    {course.summary}
                  </p>
                </div>

                <span className="mt-6 inline-flex min-h-[32px] items-center gap-1.5 text-sm font-semibold text-light-text dark:text-surface-text group-hover:text-brand-700 dark:group-hover:text-brand-300 transition-colors">
                  <span>View syllabus</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
