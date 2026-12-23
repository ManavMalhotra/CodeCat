"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  ArrowRight,
  Video,
  Clock,
  ExternalLink,
} from "lucide-react";
import Layout from "@/components/Layout";
import ProgressBar from "@/components/ProgressBar";
import MiniCalendar from "@/components/dashboard/MiniCalendar";
import NextClassHero from "@/components/dashboard/NextClassHero";
import {
  Avatar,
  Badge,
  CardSkeleton,
  EmptyState,
  SectionCard,
  StatCard,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import {
  getMyCourses,
  getStudentClasses,
  getAssignmentsByCourse,
  getMySubmissions,
} from "@/services/api";
import { queryKeys, STALE } from "@/lib/queryClient";
import { fetchCourseProgressMap } from "@/lib/queries";
import {
  formatDate,
  formatTime,
  getGreeting,
  parseTimestamp,
  toDateKey,
} from "@/lib/format";

export default function StudentDashboard() {
  const { user, profile } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date()));

  const coursesQ = useQuery({
    queryKey: queryKeys.myCourses(user?.uid),
    enabled: Boolean(user?.uid),
    queryFn: () => getMyCourses().then((r) => r.data || []),
  });
  const classesQ = useQuery({
    queryKey: queryKeys.studentClasses(user?.uid),
    enabled: Boolean(user?.uid),
    queryFn: () => getStudentClasses().then((r) => r.data || []),
    staleTime: STALE.LIVE,
  });
  const subsQ = useQuery({
    queryKey: queryKeys.mySubmissions(user?.uid),
    enabled: Boolean(user?.uid),
    queryFn: () => getMySubmissions().then((r) => r.data || []),
  });

  const courses = coursesQ.data || [];
  const classes = classesQ.data || [];
  const courseIdsKey = courses.map((c) => c.id).join(",");

  const submissionMap = useMemo(() => {
    const map = {};
    (subsQ.data || []).forEach((s) => {
      map[s.assignmentId] = s;
    });
    return map;
  }, [subsQ.data]);

  const assignmentsQ = useQuery({
    queryKey: ["student-assignments", user?.uid, courseIdsKey],
    enabled: Boolean(user?.uid) && courses.length > 0,
    queryFn: async () => {
      const results = await Promise.allSettled(
        courses.map((c) =>
          queryClient
            .fetchQuery({
              queryKey: queryKeys.courseAssignments(c.id),
              queryFn: () => getAssignmentsByCourse(c.id).then((r) => r.data || []),
            })
            .then((list) => list.map((a) => ({ ...a, courseTitle: c.title })))
        )
      );
      return results.filter((r) => r.status === "fulfilled").flatMap((r) => r.value);
    },
  });

  const progressQ = useQuery({
    queryKey: queryKeys.courseProgressMap(user?.uid, courseIdsKey),
    enabled: Boolean(user?.uid) && courses.length > 0,
    queryFn: () => fetchCourseProgressMap(queryClient, user.uid, courses),
  });

  const assignments = assignmentsQ.data || [];
  const progressMap = progressQ.data || {};
  const loading = coursesQ.isLoading && classesQ.isLoading;

  const courseMap = useMemo(() => {
    const m = {};
    courses.forEach((c) => {
      m[c.id] = c;
    });
    return m;
  }, [courses]);

  const upcomingClasses = useMemo(
    () =>
      classes
        .filter((c) => c.status === "scheduled")
        .sort((a, b) => {
          const ta = parseTimestamp(a.startTime)?.getTime() ?? Number.MAX_SAFE_INTEGER;
          const tb = parseTimestamp(b.startTime)?.getTime() ?? Number.MAX_SAFE_INTEGER;
          return ta - tb;
        }),
    [classes]
  );

  const nextClass = upcomingClasses[0] || null;
  const completedClasses = classes.filter((c) => c.status === "completed");
  const pendingAssignments = assignments.filter((a) => !submissionMap[a.id]);
  const totalCompletedLessons = Object.values(progressMap).reduce(
    (sum, p) => sum + (p?.completedLessons || 0),
    0
  );
  const avgProgress =
    courses.length > 0
      ? Math.round(
          courses.reduce((s, c) => s + (progressMap[c.id]?.progressPercentage || 0), 0) /
            courses.length
        )
      : 0;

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
    <>
      <section className="surface-card p-4">
        <div className="flex items-center gap-3">
          <Avatar name={profile?.name || profile?.email} src={profile?.avatarUrl} role="student" seed={profile?.name || profile?.id} size="lg" tone={1} />
          <div className="min-w-0 flex-1">
            <Link href="/profile" className="text-sm font-semibold text-[#1F1B18] hover:text-[#9A3412] truncate block">
              {profile?.name || "Student"}
            </Link>
            <p className="text-xs text-[#665E57] truncate">
              {courses.length} {courses.length === 1 ? "course" : "courses"} · {totalCompletedLessons} lessons done
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-3.5">
          <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE9E0] px-3 py-2 text-center">
            <div className="text-base font-semibold text-[#1F1B18] tabular-nums">{avgProgress}%</div>
            <div className="text-[11px] text-[#665E57]">Avg progress</div>
          </div>
          <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE9E0] px-3 py-2 text-center">
            <div className="text-base font-semibold text-[#1F1B18] tabular-nums">
              {completedClasses.length}
            </div>
            <div className="text-[11px] text-[#665E57]">Classes attended</div>
          </div>
        </div>
      </section>

      <MiniCalendar
        title="My schedule"
        events={calendarEvents}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        onEventClick={() => router.push("/student/classes")}
      />

      <SectionCard
        title="Course progress"
        action={
          <Link href="/student/progress" className="text-xs font-semibold text-[#9A3412] hover:underline">
            Details
          </Link>
        }
      >
        {loading ? (
          <div className="space-y-3">
            <div className="shimmer h-8 rounded-lg" />
            <div className="shimmer h-8 rounded-lg" />
          </div>
        ) : courses.length === 0 ? (
          <p className="text-xs text-[#665E57]">Enroll in a course to track progress here.</p>
        ) : (
          <div className="space-y-3.5">
            {courses.slice(0, 4).map((c) => {
              const p = progressMap[c.id];
              const pct = Math.round(p?.progressPercentage || 0);
              return (
                <Link
                  key={c.id}
                  href={`/course-learning/${c.id}`}
                  className="block group"
                >
                  <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                    <span className="font-medium text-[#1F1B18] group-hover:text-[#9A3412] truncate">
                      {c.title}
                    </span>
                    <span className="text-[#665E57] tabular-nums shrink-0">{pct}%</span>
                  </div>
                  <ProgressBar progress={pct} label={`${c.title} progress`} height="h-1.5" />
                </Link>
              );
            })}
          </div>
        )}
      </SectionCard>
    </>
  );

  return (
    <Layout
      title={`${getGreeting()}, ${profile?.name?.split(" ")[0] || "there"}`}
      subtitle="Your upcoming classes, courses, and assignments in one place"
      rightRail={rightRail}
    >
      <div className="space-y-5">
        <NextClassHero
          cls={nextClass}
          courseLabel={nextClass ? courseMap[nextClass.courseId]?.title : undefined}
          personLabel={nextClass ? courseMap[nextClass.courseId]?.teacherName : undefined}
          primaryAction={
            nextClass?.meetingLink ? (
              <a
                href={nextClass.meetingLink}
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
              >
                <Video className="w-4 h-4" aria-hidden="true" />
                <span>Join class</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
              </a>
            ) : nextClass ? (
              <Link href="/student/classes" className="btn-primary">
                <CalendarDays className="w-4 h-4" aria-hidden="true" />
                <span>View class details</span>
              </Link>
            ) : null
          }
          secondaryAction={
            nextClass ? (
              <Link href="/student/classes" className="btn-secondary">
                All classes
              </Link>
            ) : null
          }
          emptyAction={
            <Link href="/student/courses" className="btn-primary">
              Browse courses
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          }
        />

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
          ) : (
            <>
              <StatCard
                label="Enrolled courses"
                value={courses.length}
                icon={<BookOpen />}
                color="brand"
                onClick={() => router.push("/student/my-courses")}
              />
              <StatCard
                label="Upcoming classes"
                value={upcomingClasses.length}
                icon={<CalendarDays />}
                color="indigo"
                onClick={() => router.push("/student/classes")}
              />
              <StatCard
                label="Completed classes"
                value={completedClasses.length}
                icon={<CheckCircle2 />}
                color="emerald"
                onClick={() => router.push("/student/classes")}
              />
              <StatCard
                label="Assignments due"
                value={pendingAssignments.length}
                icon={<ClipboardList />}
                color={pendingAssignments.length > 0 ? "amber" : "neutral"}
                onClick={() => router.push("/student/assignments")}
              />
            </>
          )}
        </div>

        {/* Courses + Assignments Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <SectionCard
            className="lg:col-span-7"
            title="My courses"
            padded={false}
            action={
              <Link
                href="/student/my-courses"
                className="text-xs font-semibold text-[#9A3412] hover:underline inline-flex items-center gap-1"
              >
                View all
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            }
          >
            {loading ? (
              <div className="p-5 space-y-3">
                <CardSkeleton lines={2} />
                <CardSkeleton lines={2} />
              </div>
            ) : courses.length === 0 ? (
              <EmptyState
                icon={<BookOpen />}
                title="No courses yet"
                description="Browse available courses and send an enrollment request to start learning."
                action={
                  <Link href="/student/courses" className="btn-primary">
                    Browse courses
                  </Link>
                }
              />
            ) : (
              <div className="divide-y divide-[#F0EBE2]">
                {courses.slice(0, 4).map((course) => {
                  const p = progressMap[course.id];
                  const pct = Math.round(p?.progressPercentage || 0);
                  return (
                    <Link
                      key={course.id}
                      href={`/course-learning/${course.id}`}
                      className="flex items-center gap-4 px-5 py-4 hover:bg-[#FAF7F2] transition-colors group"
                    >
                      <span className="w-10 h-10 rounded-xl bg-[#FFF0E5] text-[#C2410C] border border-[#F5D6BE] flex items-center justify-center shrink-0">
                        <BookOpen className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-[#1F1B18] group-hover:text-[#9A3412] truncate">
                            {course.title}
                          </p>
                          <span className="text-xs font-semibold text-[#524B45] tabular-nums shrink-0">
                            {pct}%
                          </span>
                        </div>
                        <p className="text-xs text-[#665E57] truncate mt-0.5">
                          {course.teacherName || course.level || "Self-paced & live"}
                          {p?.totalLessons ? ` · ${p.completedLessons}/${p.totalLessons} lessons` : ""}
                        </p>
                        <div className="mt-2">
                          <ProgressBar progress={pct} height="h-1.5" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </SectionCard>

          <SectionCard
            className="lg:col-span-5"
            title="Assignments"
            padded={false}
            action={
              <Link
                href="/student/assignments"
                className="text-xs font-semibold text-[#9A3412] hover:underline inline-flex items-center gap-1"
              >
                View all
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            }
          >
            {loading ? (
              <div className="p-5 space-y-3">
                <CardSkeleton lines={2} />
                <CardSkeleton lines={2} />
              </div>
            ) : assignments.length === 0 ? (
              <EmptyState
                icon={<ClipboardList />}
                title="No assignments yet"
                description="Homework assigned in your enrolled courses will appear here."
              />
            ) : (
              <div className="divide-y divide-[#F0EBE2]">
                {assignments.slice(0, 5).map((a) => {
                  const sub = submissionMap[a.id];
                  return (
                    <Link
                      key={a.id}
                      href="/student/assignments"
                      className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#FAF7F2] transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#1F1B18] truncate">{a.title}</p>
                        <p className="text-xs text-[#665E57] truncate mt-0.5 flex items-center gap-1">
                          <span className="truncate">{a.courseTitle}</span>
                          {a.dueDate && (
                            <>
                              <span aria-hidden="true">·</span>
                              <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span className="tabular-nums">{formatDate(a.dueDate)}</span>
                            </>
                          )}
                        </p>
                      </div>
                      <Badge variant={sub ? (sub.status || "submitted") : "warning"}>
                        {sub ? sub.status || "Submitted" : "Pending"}
                      </Badge>
                    </Link>
                  );
                })}
              </div>
            )}
          </SectionCard>
        </div>

        {/* Upcoming Classes Preview */}
        {upcomingClasses.length > 1 && (
          <SectionCard
            title="Coming up next"
            padded={false}
            action={
              <Link href="/student/classes" className="text-xs font-semibold text-[#9A3412] hover:underline">
                Full schedule
              </Link>
            }
          >
            <div className="divide-y divide-[#F0EBE2]">
              {upcomingClasses.slice(1, 5).map((cls) => (
                <Link
                  key={cls.id}
                  href="/student/classes"
                  className="flex items-center gap-4 px-5 py-3.5 hover:bg-[#FAF7F2] transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#FAF7F2] border border-[#E6DFD5] flex flex-col items-center justify-center shrink-0 tabular-nums">
                    <span className="text-[10px] font-semibold uppercase text-[#9A3412] leading-none">
                      {cls.startTime ? formatDate(cls.startTime, { month: "short" }) : "TBD"}
                    </span>
                    <span className="text-base font-semibold text-[#1F1B18] leading-tight">
                      {cls.startTime ? parseTimestamp(cls.startTime)?.getDate() : "--"}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#1F1B18] truncate">
                      {cls.title || "Live session"}
                    </p>
                    <p className="text-xs text-[#665E57] truncate tabular-nums">
                      {cls.startTime ? `${formatDate(cls.startTime)} · ${formatTime(cls.startTime)}` : "Time TBD"}
                      {courseMap[cls.courseId]?.title ? ` · ${courseMap[cls.courseId].title}` : ""}
                    </p>
                  </div>
                  <Badge variant="scheduled">Scheduled</Badge>
                </Link>
              ))}
            </div>
          </SectionCard>
        )}
      </div>
    </Layout>
  );
}
