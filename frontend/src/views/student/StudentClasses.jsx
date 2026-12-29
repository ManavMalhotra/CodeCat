"use client";

import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  Clock,
  ExternalLink,
  Video,
  CheckCircle2,
  XCircle,
  BookOpen,
} from "lucide-react";
import Layout from "@/components/Layout";
import MiniCalendar from "@/components/dashboard/MiniCalendar";
import { Badge, CardSkeleton, EmptyState, FilterTabs } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { getStudentClasses, getMyCourses } from "@/services/api";
import { queryKeys, STALE } from "@/lib/queryClient";
import {
  formatDate,
  formatTimeRange,
  parseTimestamp,
  toDateKey,
} from "@/lib/format";

export default function StudentClasses() {
  const { user, timeZone } = useAuth();
  const [filter, setFilter] = useState("all");
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date(), timeZone));

  const classesQ = useQuery({
    queryKey: queryKeys.studentClasses(user?.uid),
    enabled: Boolean(user?.uid),
    queryFn: () => getStudentClasses().then((r) => r.data || []),
    staleTime: STALE.LIVE,
  });
  const coursesQ = useQuery({
    queryKey: queryKeys.myCourses(user?.uid),
    enabled: Boolean(user?.uid),
    queryFn: () => getMyCourses().then((r) => r.data || []),
  });

  const classes = classesQ.data || [];
  const courseMap = useMemo(() => {
    const map = {};
    (coursesQ.data || []).forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [coursesQ.data]);
  const loading = classesQ.isLoading;

  const tabs = useMemo(
    () => [
      { id: "all", label: "All", count: classes.length },
      { id: "scheduled", label: "Scheduled", count: classes.filter((c) => c.status === "scheduled").length },
      { id: "completed", label: "Completed", count: classes.filter((c) => c.status === "completed").length },
      { id: "cancelled", label: "Cancelled", count: classes.filter((c) => c.status === "cancelled").length },
    ],
    [classes]
  );

  const filtered = useMemo(() => {
    const base = filter === "all" ? classes : classes.filter((c) => c.status === filter);
    return [...base].sort((a, b) => {
      const ta = parseTimestamp(a.startTime)?.getTime() ?? 0;
      const tb = parseTimestamp(b.startTime)?.getTime() ?? 0;
      return tb - ta;
    });
  }, [classes, filter]);

  const calendarEvents = useMemo(
    () =>
      classes
        .filter((c) => c.status !== "cancelled" && c.startTime)
        .map((c) => ({
          id: c.id,
          title: c.title || courseMap[c.courseId]?.title || "Live class",
          startTime: c.startTime,
          meta: courseMap[c.courseId]?.title || "",
        })),
    [classes, courseMap]
  );

  const rightRail = (
    <MiniCalendar
      title="Class calendar"
      events={calendarEvents}
      selectedDate={selectedDate}
      onSelectDate={setSelectedDate}
      timeZone={timeZone}
    />
  );

  return (
    <Layout
      title="Classes"
      subtitle={`${filtered.length} ${filtered.length === 1 ? "session" : "sessions"} shown`}
      rightRail={rightRail}
    >
      <div className="mb-5">
        <FilterTabs tabs={tabs} active={filter} onChange={setFilter} />
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} lines={2} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            icon={<CalendarDays />}
            title="No classes found"
            description={
              filter === "all"
                ? "Your live sessions will appear here once scheduled."
                : `No ${filter} classes at the moment.`
            }
          />
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((cls) => {
            const start = parseTimestamp(cls.startTime);
            const end = parseTimestamp(cls.endTime);
            const now = Date.now();
            const isLive =
              cls.status === "scheduled" &&
              start &&
              start.getTime() <= now &&
              (!end || end.getTime() > now);
            const course = courseMap[cls.courseId];

            return (
              <article
                key={cls.id}
                className="surface-card p-5 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="w-14 h-14 rounded-xl bg-[#FAF7F2] border border-[#E6DFD5] flex flex-col items-center justify-center shrink-0 tabular-nums">
                  <span className="text-[11px] font-semibold uppercase text-[#9A3412] leading-none">
                    {start ? formatDate(start, { month: "short" }, timeZone) : "TBD"}
                  </span>
                  <span className="text-xl font-semibold text-[#1F1B18] leading-tight">
                    {start ? formatDate(start, { day: "numeric" }, timeZone) : "--"}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-[15.5px] font-semibold text-[#1F1B18] truncate">
                      {cls.title || "Live session"}
                    </h2>
                    {isLive ? (
                      <Badge variant="danger">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#B91C1C]" aria-hidden="true" />
                        Live now
                      </Badge>
                    ) : (
                      <Badge variant={cls.status || "scheduled"}>{cls.status || "Scheduled"}</Badge>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#665E57] mt-1.5 tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {start ? `${formatDate(start, undefined, timeZone)} · ${formatTimeRange(start, end, timeZone, true)}` : "Time TBD"}
                    </span>
                    {course?.title && (
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        {course.title}
                      </span>
                    )}
                  </div>

                  {cls.notes && (
                    <p className="text-xs text-[#524B45] mt-2 line-clamp-2">{cls.notes}</p>
                  )}
                </div>

                <div className="shrink-0 flex items-center gap-2">
                  {cls.status === "scheduled" && cls.meetingLink ? (
                    <a
                      href={cls.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      className={isLive ? "btn-primary" : "btn-secondary"}
                    >
                      <Video className="w-4 h-4" aria-hidden="true" />
                      <span>{isLive ? "Join live" : "Join link"}</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
                    </a>
                  ) : cls.status === "completed" ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534] bg-[#EAF4EC] border border-[#BBF7D0] px-3 py-2 rounded-xl">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      Attended
                    </span>
                  ) : cls.status === "cancelled" ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-xl">
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      Cancelled
                    </span>
                  ) : (
                    <span className="text-xs text-[#665E57] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#EFE9E0]">
                      Link pending
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </Layout>
  );
}
