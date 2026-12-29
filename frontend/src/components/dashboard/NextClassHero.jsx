"use client";

import React from "react";
import { Clock, User, Video, BookOpen, CalendarDays } from "lucide-react";
import { formatDate, formatTimeRange } from "@/lib/format";

export default function NextClassHero({
  cls,
  personLabel,
  courseLabel,
  timeZone,
  primaryAction,
  secondaryAction,
  emptyTitle = "No upcoming classes scheduled",
  emptyDescription = "Your next live session will appear here once it is scheduled.",
  emptyAction,
}) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-[#FFF0E5] border border-[#F5D6BE] px-6 py-6 sm:px-7 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="relative z-10 max-w-lg min-w-0">
        {cls ? (
          <>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/85 border border-[#F0CCB0] text-xs font-semibold text-[#9A3412] mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C2410C]" aria-hidden="true" />
              <span>Next live class</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-semibold text-[#1F1B18] tracking-[-0.02em] leading-snug">
              {cls.title || "Live session"}
            </h2>

            {courseLabel && (
              <p className="text-sm text-[#6B4A35] mt-1 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{courseLabel}</span>
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-4 text-[13.5px] text-[#4A3528] tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#9A3412] shrink-0" aria-hidden="true" />
                {cls.startTime
                  ? `${formatDate(cls.startTime, undefined, timeZone)} · ${formatTimeRange(cls.startTime, cls.endTime, timeZone, true)}`
                  : "Time TBD"}
              </span>
              {personLabel && (
                <span className="inline-flex items-center gap-1.5">
                  <User className="w-4 h-4 text-[#9A3412] shrink-0" aria-hidden="true" />
                  <span className="truncate">{personLabel}</span>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 mt-5">
              {primaryAction}
              {secondaryAction}
            </div>
          </>
        ) : (
          <>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/85 border border-[#F0CCB0] text-xs font-semibold text-[#9A3412] mb-3">
              <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All caught up</span>
            </div>
            <h2 className="text-xl font-semibold text-[#1F1B18] tracking-[-0.02em]">
              {emptyTitle}
            </h2>
            <p className="text-sm text-[#6B4A35] mt-1.5 leading-relaxed">
              {emptyDescription}
            </p>
            {emptyAction && <div className="mt-5">{emptyAction}</div>}
          </>
        )}
      </div>

      {/* Optimized lightweight WebP mascot blended on Soft Peach #FFF0E5 */}
      <div className="hidden sm:flex items-end justify-end shrink-0 w-44 md:w-52 lg:w-60 -mb-6 -mr-2 pointer-events-none select-none">
        <img
          src="/images/codecat-mascot.webp"
          alt=""
          width={646}
          height={491}
          className="w-full h-auto object-contain"
        />
      </div>
    </section>
  );
}
