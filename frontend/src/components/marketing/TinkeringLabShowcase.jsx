"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Play, RotateCw, CheckCircle2 } from "lucide-react";

function LabPreviewFrame({ id }) {
  if (id === "python") {
    return (
      <div className="flex h-full min-h-[340px] flex-col justify-between rounded-[20px] border border-light-text/12 bg-band-paper p-5 sm:p-7 dark:border-white/12">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-brand-700 dark:text-brand-300">
          <span>Python Grid Game · Lesson 04</span>
          <span className="rounded-md bg-band-peach px-2.5 py-1 text-light-text tabular-nums dark:text-surface-text">
            Score: 30
          </span>
        </div>

        <div className="my-5 grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
          <div className="sm:col-span-7 rounded-2xl bg-band-ink p-4 sm:p-5 text-[#f5efe6] flex flex-col justify-between border border-[#3a3128]">
            <div className="flex items-center gap-1.5 pb-3 border-b border-[#3a3128]" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-[#e9833a]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#f5b951]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#6bbf86]" />
              <span className="ml-2 text-[11px] font-mono text-[#c2b5a7]">maze_game.py</span>
            </div>
            <pre className="mt-3 overflow-x-auto font-mono text-[13.5px] leading-[1.6] text-[#f5efe6]">
              <code>{`def collect_star(pos, stars):
  if pos in stars:
    stars.remove(pos)
    return 10
  return 0`}</code>
            </pre>
            <div className="mt-3 pt-2.5 border-t border-[#3a3128] flex items-center justify-between text-[11px] font-mono text-[#c2b5a7]">
              <span>&gt; running...</span>
              <span className="text-[#f3ab70]">3 stars left</span>
            </div>
          </div>

          <div
            className="sm:col-span-5 rounded-2xl bg-white dark:bg-surface border border-light-text/10 dark:border-white/10 p-4 flex flex-col justify-center"
            aria-hidden="true"
          >
            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: 16 }).map((_, i) => {
                const cellClass =
                  i === 5
                    ? "bg-brand-600"
                    : i === 2 || i === 10 || i === 14
                    ? "bg-[#2f6a43]"
                    : i === 6 || i === 9
                    ? "bg-light-text/15 dark:bg-white/15"
                    : "bg-band-paper border border-light-text/10 dark:border-white/10";
                return (
                  <div
                    key={i}
                    className={`aspect-square rounded-lg flex items-center justify-center ${cellClass}`}
                  >
                    {i === 5 && <span className="w-2.5 h-2.5 rounded-full bg-white" />}
                    {(i === 2 || i === 10 || i === 14) && (
                      <span className="w-2 h-2 rotate-45 bg-[#fdf6ec]" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <p className="text-sm text-light-text-secondary dark:text-surface-muted">
          Students write loops, track coordinates, and debug working games they share with family.
        </p>
      </div>
    );
  }

  if (id === "web") {
    return (
      <div className="flex h-full min-h-[340px] flex-col justify-between rounded-[20px] border border-light-text/12 bg-band-paper p-5 sm:p-7 dark:border-white/12">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#235433] dark:text-[#86c99b]">
          <span>Student Portfolio · HTML &amp; CSS</span>
          <span className="rounded-md bg-band-sage px-2.5 py-1 text-light-text dark:text-surface-text">
            Responsive
          </span>
        </div>

        <div className="my-5 rounded-2xl border border-light-text/12 bg-white shadow-sm overflow-hidden dark:border-white/12 dark:bg-surface">
          <div className="flex items-center gap-2 border-b border-light-border bg-light-bg-secondary px-4 py-2.5 dark:border-surface-border dark:bg-surface-card">
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-light-text/20 dark:bg-white/20" />
              <span className="w-2.5 h-2.5 rounded-full bg-light-text/20 dark:bg-white/20" />
              <span className="w-2.5 h-2.5 rounded-full bg-light-text/20 dark:bg-white/20" />
            </div>
            <span className="ml-2 flex-1 rounded-md bg-white px-2.5 py-1 font-mono text-[11px] text-light-text-secondary truncate dark:bg-surface dark:text-surface-muted">
              maya-projects/index.html
            </span>
          </div>

          <div className="p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-display text-base font-bold text-light-text dark:text-surface-text">
                  Maya&apos;s Weather Log
                </p>
                <p className="text-xs text-light-text-secondary dark:text-surface-muted">
                  First HTML, CSS grid &amp; JavaScript page
                </p>
              </div>
              <span className="rounded-lg bg-brand-600 px-3 py-1.5 text-[11px] font-semibold text-white shrink-0">
                Add note
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {[
                { day: "Mon", temp: "24°C", bg: "bg-band-sky" },
                { day: "Tue", temp: "21°C", bg: "bg-band-peach" },
                { day: "Wed", temp: "26°C", bg: "bg-band-sage" },
              ].map((entry) => (
                <div
                  key={entry.day}
                  className={`rounded-xl ${entry.bg} border border-light-text/10 p-3 text-center dark:border-white/10`}
                >
                  <p className="text-[11px] font-semibold text-light-text-secondary dark:text-surface-muted">
                    {entry.day}
                  </p>
                  <p className="mt-1 font-display text-base font-bold text-light-text tabular-nums dark:text-surface-text">
                    {entry.temp}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="text-sm text-light-text-secondary dark:text-surface-muted">
          Covers semantic HTML, CSS layouts, forms, and JavaScript interactivity. No hardware kit required.
        </p>
      </div>
    );
  }

  if (id === "logic") {
    return (
      <div className="flex h-full min-h-[340px] flex-col justify-between rounded-[20px] border border-light-text/12 bg-band-paper p-5 sm:p-7 dark:border-white/12">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-brand-700 dark:text-brand-300">
          <span>Visual Logic Sequence · Unit 02</span>
          <span className="rounded-md bg-band-lavender px-2.5 py-1 text-light-text dark:text-surface-text">
            Grades K–4
          </span>
        </div>

        <div className="my-5 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          <div className="sm:col-span-7 space-y-2.5" aria-hidden="true">
            <div className="flex items-center gap-2.5 rounded-xl bg-band-ink px-4 py-3 text-sm font-semibold text-white border border-[#3a3128]">
              <Play className="w-4 h-4 text-[#f3ab70] shrink-0" />
              <span>When start pressed</span>
            </div>
            <div className="ml-5 flex items-center gap-2.5 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white">
              <RotateCw className="w-4 h-4 shrink-0" />
              <span>Repeat 4 times</span>
            </div>
            <div className="ml-10 flex items-center justify-between rounded-xl border border-light-text/15 bg-white px-4 py-2.5 text-sm font-medium text-light-text dark:border-white/15 dark:bg-surface dark:text-surface-text">
              <span>Move 2 steps</span>
              <span className="text-xs font-semibold text-brand-700 tabular-nums dark:text-brand-300">+2</span>
            </div>
            <div className="ml-10 flex items-center justify-between rounded-xl border border-light-text/15 bg-white px-4 py-2.5 text-sm font-medium text-light-text dark:border-white/15 dark:bg-surface dark:text-surface-text">
              <span>Turn right 90°</span>
              <CheckCircle2 className="w-4 h-4 text-[#2f6a43] dark:text-[#86c99b]" />
            </div>
          </div>

          <div
            className="sm:col-span-5 aspect-square rounded-2xl border border-light-text/12 bg-white p-5 flex items-center justify-center dark:border-white/12 dark:bg-surface"
            aria-hidden="true"
          >
            <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
              <rect x="20" y="20" width="80" height="80" rx="12" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" strokeDasharray="5 5" className="text-light-text dark:text-surface-text" />
              <path d="M24 96V24H96V96H34" stroke="#c2410c" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="24" cy="96" r="7" fill="#1f1b18" className="dark:fill-[#f5efe6]" />
              <circle cx="96" cy="24" r="6" fill="#2f6a43" />
            </svg>
          </div>
        </div>

        <p className="text-sm text-light-text-secondary dark:text-surface-muted">
          Younger learners practice sequencing, loops, and debugging before moving into typed code.
        </p>
      </div>
    );
  }

  // Default: AI & ML Concepts (honest teacher-led concept lab)
  const sampleBars = [
    { label: "Rounded leaf", pct: 86, tone: "bg-[#2f6a43]" },
    { label: "Pointed leaf", pct: 11, tone: "bg-brand-600" },
    { label: "Unsure / noisy sample", pct: 3, tone: "bg-light-text/30 dark:bg-white/30" },
  ];

  return (
    <div className="flex h-full min-h-[340px] flex-col justify-between rounded-[20px] border border-light-text/12 bg-band-paper p-5 sm:p-7 dark:border-white/12">
      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-light-text dark:text-surface-text">
        <span>Intro ML Notebook · Sample Classifier</span>
        <span className="rounded-md bg-band-sky px-2.5 py-1 text-brand-700 dark:text-brand-300">
          Live concept lab
        </span>
      </div>

      <div className="my-5 border-y border-light-text/12 py-5 space-y-4 dark:border-white/12">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
          <p className="font-display text-sm font-bold text-light-text dark:text-surface-text">
            Test input: Width 4.2 cm · Edge smooth
          </p>
          <span className="text-xs font-medium text-light-text-secondary dark:text-surface-muted">
            Teacher-led dataset
          </span>
        </div>

        <div className="space-y-3.5">
          {sampleBars.map((row) => (
            <div key={row.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-light-text dark:text-surface-text">{row.label}</span>
                <span className="text-light-text-secondary tabular-nums dark:text-surface-muted">
                  {row.pct}%
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-light-text/10 dark:bg-white/10">
                <div
                  className={`h-full rounded-full ${row.tone}`}
                  style={{ width: `${row.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="text-sm text-light-text-secondary dark:text-surface-muted">
        Explore how data shapes predictions in teacher-led lessons. Automated AI practice is planned on our roadmap.
      </p>
    </div>
  );
}

const TRACKS = [
  {
    id: "ai",
    title: "AI & ML Concepts",
    line: "Introductory experiments with small datasets and honest limits.",
    href: "/courses/machine-learning",
  },
  {
    id: "python",
    title: "Python & Games",
    line: "Turn loops and coordinates into playable games and mini-tools.",
    href: "/courses/python",
  },
  {
    id: "logic",
    title: "Programming Fundamentals",
    line: "Clear visual sequencing and loops for Grades K–4.",
    href: "/courses/programming-fundamentals",
  },
];

export default function TinkeringLabShowcase() {
  const [selectedId, setSelectedId] = useState("ai");
  const tabRefs = useRef([]);
  const current = TRACKS.find((t) => t.id === selectedId) || TRACKS[0];

  const handleKeyDown = (e, index) => {
    let nextIndex = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      nextIndex = (index + 1) % TRACKS.length;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      nextIndex = (index - 1 + TRACKS.length) % TRACKS.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = TRACKS.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      setSelectedId(TRACKS[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
      <div className="lg:col-span-7 flex flex-col">
        <div
          id={`lab-panel-${current.id}`}
          role="tabpanel"
          aria-labelledby={`lab-tab-${current.id}`}
          tabIndex={0}
          className="flex-1 rounded-[20px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 dark:focus-visible:ring-brand-400 dark:focus-visible:ring-offset-surface"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0.92, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0.92, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="h-full"
            >
              <LabPreviewFrame id={current.id} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="lg:col-span-5 flex flex-col justify-between">
        <div>
          <h2 className="text-[clamp(1.875rem,3vw,2.5rem)] font-semibold tracking-[-0.025em] leading-[1.15] text-light-text dark:text-surface-text">
            See what students build inside each track
          </h2>
          <p className="mt-3 text-base text-light-text-secondary dark:text-surface-muted leading-relaxed">
            Switch tracks to preview the core project students complete with teacher feedback.
          </p>

          <div
            role="tablist"
            aria-label="Choose a course track"
            aria-orientation="vertical"
            className="mt-6 space-y-2.5"
          >
            {TRACKS.map((track, idx) => {
              const isActive = track.id === selectedId;
              return (
                <button
                  key={track.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`lab-tab-${track.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`lab-panel-${track.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setSelectedId(track.id)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  className={`group flex w-full min-h-[68px] items-center justify-between gap-4 rounded-xl border px-5 py-3.5 text-left transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 dark:focus-visible:ring-brand-400 dark:focus-visible:ring-offset-surface ${
                    isActive
                      ? "border-band-ink bg-band-ink text-white dark:border-brand-700 dark:bg-brand-700"
                      : "border-light-text/15 bg-band-paper text-light-text hover:border-light-text/30 hover:bg-light-hover dark:border-white/12 dark:bg-white/[0.04] dark:text-surface-text dark:hover:border-white/25 dark:hover:bg-white/[0.08]"
                  }`}
                >
                  <div>
                    <p className="font-display text-[15px] font-bold">
                      {track.title}
                    </p>
                    <p
                      className={`mt-0.5 text-sm ${
                        isActive
                          ? "text-white"
                          : "text-light-text-secondary dark:text-surface-muted"
                      }`}
                    >
                      {track.line}
                    </p>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                      isActive
                        ? "text-[#f3ab70] dark:text-white"
                        : "text-light-text/50 dark:text-white/55"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4">
          <Link
            href={current.href}
            className="group inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-brand-700 dark:text-brand-300 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded-lg px-1 dark:focus-visible:ring-brand-400"
          >
            <span>See {current.title} syllabus</span>
            <ArrowRight
              className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </div>
  );
}
