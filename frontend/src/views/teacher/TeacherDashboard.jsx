"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Users,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  CalendarDays,
  Clock,
  BookOpen,
  Plus,
  ArrowRight,
  ExternalLink,
  Video,
} from "lucide-react";
import Layout from "@/components/Layout";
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
import { usePlatformConfig } from "@/context/PlatformConfigContext";
import {
  getTeacherClasses,
  getAllCourses,
  getAssignmentsByCourse,
  getSubmissionsByAssignment,
  getUserById,
  getTeacherEarnings,
} from "@/services/api";
import { queryKeys, STALE } from "@/lib/queryClient";
import {
  formatDate,
  formatTime,
  formatTimeRange,
  getGreeting,
  parseTimestamp,
  toDateKey,
} from "@/lib/format";

export default function TeacherDashboard() {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const { formatMoney, defaultTeacherRate, teacherEarningsEnabled } = usePlatformConfig();
  const earningsVisible =
    teacherEarningsEnabled !== false && profile?.earningsDisabled !== true;
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date()));

  const classesQ = useQuery({
    queryKey: queryKeys.teacherClasses(profile?.id),
    enabled: Boolean(profile?.id),
    queryFn: () => getTeacherClasses().then((r) => r.data || []),
    staleTime: STALE.LIVE,
  });
  const coursesQ = useQuery({
    queryKey: queryKeys.courses,
    enabled: Boolean(profile?.id),
    queryFn: () => getAllCourses().then((r) => r.data || []),
    staleTime: STALE.CATALOG,
  });
  const earningsQ = useQuery({
    queryKey: queryKeys.teacherEarnings(profile?.id),
    enabled: Boolean(profile?.id && earningsVisible),
    queryFn: () => getTeacherEarnings().then((r) => r.data || null),
  });

  const classes = classesQ.data || [];
  const courses = useMemo(
    () =>
      profile?.id
        ? (coursesQ.data || []).filter(
            (c) => c.teacherId === profile.id || (c.teacherIds || []).includes(profile.id)
          )
        : [],
    [coursesQ.data, profile?.id]
  );
  const earnings = earningsQ.data || null;

  const studentIdsKey = useMemo(
    () => [...new Set(classes.map((c) => c.studentId).filter(Boolean))].sort().join(","),
    [classes]
  );
  const usersQ = useQuery({
    queryKey: ["teacher-dashboard-users", studentIdsKey],
    enabled: Boolean(studentIdsKey),
    queryFn: async () => {
      const ids = studentIdsKey.split(",").filter(Boolean);
      const userResults = await Promise.allSettled(
        ids.map((id) =>
          queryClient
            .fetchQuery({
              queryKey: queryKeys.user(id),
              queryFn: () => getUserById(id).then((r) => r.data),
              staleTime: STALE.CATALOG,
            })
            .then((u) => [id, u])
        )
      );
      const uMap = {};
      userResults.forEach((r) => {
        if (r.status === "fulfilled" && r.value[1]) uMap[r.value[0]] = r.value[1];
      });
      return uMap;
    },
  });

  const myCourseIdsKey = courses.map((c) => c.id).join(",");
  const reviewsQ = useQuery({
    queryKey: ["teacher-pending-reviews", profile?.id, myCourseIdsKey],
    enabled: Boolean(profile?.id) && courses.length > 0,
    queryFn: async () => {
      const assignRes = await Promise.allSettled(
        courses.map((c) =>
          queryClient
            .fetchQuery({
              queryKey: queryKeys.courseAssignments(c.id),
              queryFn: () => getAssignmentsByCourse(c.id).then((r) => r.data || []),
            })
            .then((list) => list.map((a) => ({ ...a, courseTitle: c.title })))
        )
      );
      const allAssignments = assignRes
        .filter((r) => r.status === "fulfilled")
        .flatMap((r) => r.value);

      const subRes = await Promise.allSettled(
        allAssignments.slice(0, 12).map((a) =>
          queryClient
            .fetchQuery({
              queryKey: queryKeys.assignmentSubmissions(a.id),
              queryFn: () => getSubmissionsByAssignment(a.id).then((r) => r.data || []),
            })
            .then((list) =>
              list
                .filter((s) => !s.feedback && s.status === "submitted")
                .map((s) => ({ ...s, assignmentTitle: a.title, courseTitle: a.courseTitle }))
            )
        )
      );
      return subRes.filter((r) => r.status === "fulfilled").flatMap((r) => r.value);
    },
  });

  const userMap = usersQ.data || {};
  const pendingReviews = reviewsQ.data || [];
  const loading = classesQ.isLoading && coursesQ.isLoading;

  const courseMap = useMemo(() => {
    const m = {};
    courses.forEach((c) => {
      m[c.id] = c;
    });
    return m;
  }, [courses]);

  const todayKey = toDateKey(new Date());
  const upcoming = useMemo(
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

  const todayClasses = useMemo(
    () =>
      classes
        .filter((c) => toDateKey(c.startTime) === todayKey)
        .sort((a, b) => (parseTimestamp(a.startTime)?.getTime() ?? 0) - (parseTimestamp(b.startTime)?.getTime() ?? 0)),
    [classes, todayKey]
  );

  const completed = classes.filter((c) => c.status === "completed");
  const nextClass = upcoming[0] || null;
  const studentCount = new Set(classes.map((c) => c.studentId).filter(Boolean)).size;
  const estimatedEarnings = earnings?.totalEarnings ?? completed.length * defaultTeacherRate;

  const calendarEvents = useMemo(
    () =>
      classes
        .filter((c) => c.status !== "cancelled" && c.startTime)
        .map((c) => ({
          id: c.id,
          title: c.title || courseMap[c.courseId]?.title || "Class",
          startTime: c.startTime,
          meta: userMap[c.studentId]?.name || courseMap[c.courseId]?.title || "",
        })),
    [classes, courseMap, userMap]
  );

  const rightRail = (
    <>
      <section className="surface-card p-4">
        <div className="flex items-center gap-3">
          <Avatar name={profile?.name || profile?.email} src={profile?.avatarUrl} role="teacher" seed={profile?.name || profile?.id} size="lg" tone={0} />
          <div className="min-w-0 flex-1">
            <Link href="/profile" className="text-sm font-semibold text-[#1F1B18] hover:text-[#9A3412] truncate block">
              {profile?.name || "Teacher"}
            </Link>
            <p className="text-xs text-[#665E57] truncate">
              {profile?.skills || "Instructor"} · {courses.length} {courses.length === 1 ? "course" : "courses"}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 mt-3.5 text-center">
          <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE9E0] py-2 px-1">
            <div className="text-sm font-semibold text-[#1F1B18] tabular-nums">{todayClasses.length}</div>
            <div className="text-[11px] text-[#665E57]">Today</div>
          </div>
          <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE9E0] py-2 px-1">
            <div className="text-sm font-semibold text-[#166534] tabular-nums">{completed.length}</div>
            <div className="text-[11px] text-[#665E57]">Done</div>
          </div>
          <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE9E0] py-2 px-1">
            <div className="text-sm font-semibold text-[#9A3412] tabular-nums">{pendingReviews.length}</div>
            <div className="text-[11px] text-[#665E57]">Review</div>
          </div>
        </div>
      </section>

      <MiniCalendar
        title="Teaching calendar"
        events={calendarEvents}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        onEventClick={() => router.push("/teacher/classes")}
      />

      <SectionCard title="Quick actions">
        <div className="space-y-1.5">
          {[
            { label: "Schedule a class", href: "/teacher/classes", icon: CalendarDays },
            { label: "Manage availability", href: "/teacher/availability", icon: Clock },
            { label: "Review students", href: "/teacher/students", icon: Users },
            { label: "My courses", href: "/teacher/courses", icon: BookOpen },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-[#524B45] hover:text-[#1F1B18] hover:bg-[#FAF7F2] transition-colors"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
                  {item.label}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#665E57]" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </SectionCard>
    </>
  );

  return (
    <Layout
      title={`${getGreeting()}, ${profile?.name?.split(" ")[0] || "Teacher"}`}
      subtitle={
        earningsVisible
          ? "Today's classes, student work, and earnings at a glance"
          : "Today's classes and student work at a glance"
      }
      rightRail={rightRail}
      actions={
        <Link href="/teacher/courses" className="btn-primary">
          <Plus className="w-4 h-4" aria-hidden="true" />
          New course
        </Link>
      }
    >
      <div className="space-y-5">
        <NextClassHero
          cls={nextClass}
          courseLabel={nextClass ? courseMap[nextClass.courseId]?.title : undefined}
          personLabel={
            nextClass?.studentId
              ? userMap[nextClass.studentId]?.name || "Enrolled student"
              : undefined
          }
          emptyTitle="No upcoming classes scheduled"
          emptyDescription="Publish your availability or schedule a session from the Classes page."
          primaryAction={
            nextClass?.meetingLink ? (
              <a
                href={nextClass.meetingLink}
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
              >
                <Video className="w-4 h-4" aria-hidden="true" />
                Start class
                <ExternalLink className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
              </a>
            ) : nextClass ? (
              <Link href="/teacher/classes" className="btn-primary">
                Manage class
              </Link>
            ) : null
          }
          secondaryAction={
            nextClass ? (
              <Link href="/teacher/classes" className="btn-secondary">
                All classes
              </Link>
            ) : null
          }
          emptyAction={
            <Link href="/teacher/availability" className="btn-primary">
              Set availability
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          }
        />

        {/* KPI Cards */}
        <div className={`grid grid-cols-2 gap-3.5 ${earningsVisible ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
          {loading ? (
            Array.from({ length: earningsVisible ? 4 : 3 }).map((_, i) => <CardSkeleton key={i} />)
          ) : (
            <>
              <StatCard
                label="Students in classes"
                value={studentCount}
                icon={<Users />}
                color="indigo"
                onClick={() => router.push("/teacher/students")}
              />
              <StatCard
                label="Classes completed"
                value={completed.length}
                icon={<CheckCircle2 />}
                color="emerald"
                onClick={() => router.push("/teacher/classes")}
              />
              <StatCard
                label="Submissions to review"
                value={pendingReviews.length}
                icon={<ClipboardList />}
                color={pendingReviews.length > 0 ? "amber" : "neutral"}
                onClick={() => router.push("/teacher/students")}
              />
              {earningsVisible && (
                <StatCard
                  label="Estimated earnings"
                  value={formatMoney(estimatedEarnings)}
                  icon={<CreditCard />}
                  color="brand"
                  helper={earnings ? "Synced ledger" : `At ${formatMoney(defaultTeacherRate)} / class`}
                  onClick={() => router.push("/teacher/earnings")}
                />
              )}
            </>
          )}
        </div>

        {/* Today's Classes + Pending Reviews */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <SectionCard
            className="lg:col-span-7"
            title="Today's classes"
            padded={false}
            action={
              <Link
                href="/teacher/classes"
                className="text-xs font-semibold text-[#9A3412] hover:underline inline-flex items-center gap-1"
              >
                Full schedule
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            }
          >
            {loading ? (
              <div className="p-5 space-y-3">
                <CardSkeleton lines={2} />
                <CardSkeleton lines={2} />
              </div>
            ) : todayClasses.length === 0 ? (
              <EmptyState
                icon={<CalendarDays />}
                title="No classes today"
                description="Enjoy the open day or schedule a session for your courses."
              />
            ) : (
              <div className="divide-y divide-[#F0EBE2]">
                {todayClasses.map((cls) => (
                  <Link
                    key={cls.id}
                    href="/teacher/classes"
                    className="flex items-center gap-4 px-5 py-4 hover:bg-[#FAF7F2] transition-colors"
                  >
                    <div className="w-16 shrink-0 tabular-nums">
                      <div className="text-xs font-semibold text-[#1F1B18]">
                        {cls.startTime ? formatTime(cls.startTime) : "TBD"}
                      </div>
                      <div className="text-[11px] text-[#665E57]">
                        {formatDate(cls.startTime, { day: "numeric", month: "short" })}
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#1F1B18] truncate">
                        {cls.title || courseMap[cls.courseId]?.title || "Live class"}
                      </p>
                      <p className="text-xs text-[#665E57] truncate mt-0.5">
                        {userMap[cls.studentId]?.name || courseMap[cls.courseId]?.title || "Course session"}
                        {cls.endTime ? ` · ${formatTimeRange(cls.startTime, cls.endTime)}` : ""}
                      </p>
                    </div>
                    <Badge variant={cls.status || "scheduled"}>{cls.status || "Scheduled"}</Badge>
                  </Link>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard
            className="lg:col-span-5"
            title="Homework to review"
            padded={false}
            action={
              <Link
                href="/teacher/students"
                className="text-xs font-semibold text-[#9A3412] hover:underline inline-flex items-center gap-1"
              >
                Review
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            }
          >
            {loading ? (
              <div className="p-5 space-y-3">
                <CardSkeleton lines={2} />
                <CardSkeleton lines={2} />
              </div>
            ) : pendingReviews.length === 0 ? (
              <EmptyState
                icon={<ClipboardList />}
                title="All caught up"
                description="No unreviewed homework submissions right now."
              />
            ) : (
              <div className="divide-y divide-[#F0EBE2]">
                {pendingReviews.slice(0, 5).map((sub) => (
                  <Link
                    key={sub.id}
                    href="/teacher/students"
                    className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#FAF7F2] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#1F1B18] truncate">
                        {sub.assignmentTitle || sub.fileName}
                      </p>
                      <p className="text-xs text-[#665E57] truncate mt-0.5">
                        {userMap[sub.studentId]?.name || "Student"} · {sub.courseTitle}
                      </p>
                    </div>
                    <Badge variant="warning">Review</Badge>
                  </Link>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      </div>
    </Layout>
  );
}
