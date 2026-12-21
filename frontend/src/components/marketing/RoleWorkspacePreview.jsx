"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Video, BookOpen, ClipboardCheck, CalendarClock } from "lucide-react";

const VIEWS = {
  student: {
    id: "student",
    label: "For Students",
    heading: "One calm weekly flow from live class to finished work",
    summary:
      "Learners do not juggle scattered links or folders. Every enrolled course keeps upcoming live sessions, lesson videos, PDF notes, quizzes, and assignments together.",
    items: [
      {
        icon: Video,
        title: "Attend scheduled live sessions",
        detail: "See upcoming classes clearly and join directly from the student schedule.",
      },
      {
        icon: BookOpen,
        title: "Work through structured modules",
        detail: "Open ordered video lessons and downloadable PDF notes at your own pace.",
      },
      {
        icon: ClipboardCheck,
        title: "Submit quizzes and assignments",
        detail: "Complete checks, upload work, and track lesson progress over time.",
      },
    ],
  },
  teacher: {
    id: "teacher",
    label: "For Teachers",
    heading: "Organized scheduling and curriculum tools without clutter",
    summary:
      "After an admin approves your application, you manage availability, run scheduled live classes, structure course modules, and review learner submissions from one place.",
    items: [
      {
        icon: CalendarClock,
        title: "Publish availability slots",
        detail: "Keep open teaching hours accurate and manage upcoming scheduled classes.",
      },
      {
        icon: BookOpen,
        title: "Build modules and lessons",
        detail: "Add video lessons, PDF study sheets, quizzes, and assignments in order.",
      },
      {
        icon: Check,
        title: "Guide student progress",
        detail: "Review submissions and keep enrolled learners moving steadily forward.",
      },
    ],
  },
};

export default function RoleWorkspacePreview() {
  const [active, setActive] = useState("student");
  const current = VIEWS[active];

  return (
    <div>
      <div
        role="tablist"
        aria-label="Choose platform view"
        className="inline-flex p-1 rounded-full bg-light-bg dark:bg-surface border border-light-border dark:border-surface-border mb-8"
      >
        {Object.values(VIEWS).map((view) => {
          const isSelected = active === view.id;
          return (
            <button
              key={view.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`workspace-panel-${view.id}`}
              onClick={() => setActive(view.id)}
              className={`relative px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${
                isSelected
                  ? "text-white"
                  : "text-light-text-secondary dark:text-surface-muted hover:text-light-text dark:hover:text-white"
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="workspace-tab-pill"
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 rounded-full bg-brand-600"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{view.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          id={`workspace-panel-${current.id}`}
          role="tabpanel"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
        >
          <div className="lg:col-span-5">
            <h3 className="text-2xl sm:text-3xl font-bold text-light-text dark:text-surface-text leading-snug">
              {current.heading}
            </h3>
            <p className="mt-4 text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
              {current.summary}
            </p>
          </div>

          <div className="lg:col-span-7 divide-y divide-light-border dark:divide-surface-border border-y border-light-border dark:border-surface-border">
            {current.items.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="py-5 flex items-start gap-4">
                  <Icon
                    className="w-5 h-5 mt-0.5 shrink-0 text-brand-600 dark:text-brand-300"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-display font-bold text-base text-light-text dark:text-surface-text">
                      {item.title}
                    </p>
                    <p className="mt-1 text-sm sm:text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
