"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  BookOpen,
  CreditCard,
  Headphones,
  UserPlus,
  CalendarDays,
  CalendarClock,
  Video,
  ArrowRight,
  Plus,
} from "lucide-react";
import Layout from "@/components/Layout";
import AvailabilityGrid from "@/components/dashboard/AvailabilityGrid";
import {
  Badge,
  CardSkeleton,
  EmptyState,
  SectionCard,
  StatCard,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { usePlatformConfig } from "@/context/PlatformConfigContext";
import {
  getAdminDashboard,
  getAllUsers,
  getAllClasses,
  getAllAvailability,
  getAllCourses,
  getTeacherRequests,
  getEnrollmentRequests,
} from "@/services/api";
import { queryKeys, STALE } from "@/lib/queryClient";
import { formatDate, formatTime, parseTimestamp, toDateKey } from "@/lib/format";

export default function AdminDashboard() {
  const { profile, timeZone } = useAuth();
  const { formatMoney } = usePlatformConfig();
  const router = useRouter();

  const todayKey = toDateKey(new Date(), timeZone);

  const dashQ = useQuery({
    queryKey: queryKeys.adminDashboard,
    queryFn: () => getAdminDashboard().then((r) => r.data || {}),
    staleTime: STALE.LIVE,
  });
  const usersQ = useQuery({
    queryKey: queryKeys.allUsers,
    queryFn: () => getAllUsers().then((r) => r.data || []),
  });
  const classesQ = useQuery({
    queryKey: queryKeys.allClasses,
    queryFn: () => getAllClasses().then((r) => r.data || []),
    staleTime: STALE.LIVE,
  });
  const availQ = useQuery({
    queryKey: queryKeys.allAvailability,
    queryFn: () => getAllAvailability().then((r) => r.data || []),
  });
  const coursesQ = useQuery({
    queryKey: queryKeys.courses,
    queryFn: () => getAllCourses().then((r) => r.data || []),
    staleTime: STALE.CATALOG,
  });
  const teacherReqsQ = useQuery({
    queryKey: queryKeys.teacherRequests,
    queryFn: () => getTeacherRequests().then((r) => r.data || []),
    staleTime: STALE.LIVE,
  });
  const enrollReqsQ = useQuery({
    queryKey: queryKeys.enrollmentRequests,
    queryFn: () => getEnrollmentRequests().then((r) => r.data || []),
    staleTime: STALE.LIVE,
  });

  const dashboardData = dashQ.data || {};
  const allUsers = usersQ.data || [];
  const teachers = useMemo(() => allUsers.filter((u) => u.role === "teacher"), [allUsers]);
  const classes = classesQ.data || [];
  const availability = availQ.data || [];
  const courses = coursesQ.data || [];
  const teacherReqs = teacherReqsQ.data || [];
  const enrollReqs = enrollReqsQ.data || [];
  const loading = dashQ.isLoading && usersQ.isLoading && classesQ.isLoading;

  const courseMap = useMemo(() => {
    const m = {};
    courses.forEach((c) => {
      m[c.id] = c;
    });
    return m;
  }, [courses]);

  const teacherMap = useMemo(() => {
    const m = {};
    teachers.forEach((t) => {
      m[t.id || t.uid] = t;
    });
    return m;
  }, [teachers]);

  const todayClasses = useMemo(
    () =>
      classes
        .filter((c) => c.status !== "cancelled" && toDateKey(c.startTime, timeZone) === todayKey)
        .sort((a, b) => (parseTimestamp(a.startTime)?.getTime() ?? 0) - (parseTimestamp(b.startTime)?.getTime() ?? 0)),
    [classes, todayKey, timeZone]
  );

  const pendingTeacherReqs = teacherReqs.filter(
    (r) => !r.status || String(r.status).toUpperCase() === "PENDING"
  );
  const pendingEnrollReqs = enrollReqs.filter(
    (r) => !r.status || String(r.status).toLowerCase() === "pending"
  );
  const draftCourses = courses.filter((c) => c.isPublished === false);
  const openTickets = Number(dashboardData?.openSupportTickets || 0);

  const attentionItems = [
    {
      label: `${pendingTeacherReqs.length} teacher ${pendingTeacherReqs.length === 1 ? "application" : "applications"}`,
      desc: "Review pending onboarding requests",
      href: "/admin/teacher-requests",
      icon: UserPlus,
      tone: "bg-[#FFF0E5] text-[#C2410C]",
      count: pendingTeacherReqs.length,
    },
    {
      label: `${pendingEnrollReqs.length} enrollment ${pendingEnrollReqs.length === 1 ? "request" : "requests"}`,
      desc: "Approve or reject seat requests",
      href: "/admin/enrollments",
      icon: CalendarDays,
      tone: "bg-[#EEF2FF] text-[#3730A3]",
      count: pendingEnrollReqs.length,
    },
    {
      label: `${openTickets} open support ${openTickets === 1 ? "ticket" : "tickets"}`,
      desc: "Respond to learner and teacher inquiries",
      href: "/admin/support",
      icon: Headphones,
      tone: "bg-[#FEF3C7] text-[#B45309]",
      count: openTickets,
    },
    {
      label: `${draftCourses.length} draft ${draftCourses.length === 1 ? "course" : "courses"}`,
      desc: "Publish or update course listings",
      href: "/admin/courses",
      icon: BookOpen,
      tone: "bg-[#F3EFEA] text-[#524B45]",
      count: draftCourses.length,
    },
  ].filter((item) => item.count > 0);

  return (
    <Layout
      title={`Welcome back${profile?.name ? `, ${profile.name.split(" ")[0]}` : ""}`}
      subtitle="Daily operations, teacher schedule overview, and platform health"
      actions={
        <div className="flex items-center gap-2">
          <Link href="/admin/calendar" className="btn-secondary">
            <CalendarClock className="w-4 h-4" aria-hidden="true" />
            Manage hours
          </Link>
          <Link href="/admin/classes" className="btn-primary">
            <Plus className="w-4 h-4" aria-hidden="true" />
            Schedule class
          </Link>
        </div>
      }
    >
      <div className="space-y-5">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
          ) : (
            <>
              <StatCard
                label="Today's classes"
                value={todayClasses.length}
                icon={<Video />}
                color="indigo"
                helper={formatDate(todayKey)}
                onClick={() => router.push("/admin/classes")}
              />
              <StatCard
                label="Active users"
                value={dashboardData?.totalUsers || 0}
                icon={<Users />}
                color="brand"
                helper={`${teachers.filter((t) => t.status !== "blocked").length} active teachers`}
                onClick={() => router.push("/admin/users")}
              />
              <StatCard
                label="Courses"
                value={dashboardData?.totalCourses ?? courses.length}
                icon={<BookOpen />}
                color="emerald"
                helper={`${dashboardData?.totalEnrollments ?? 0} total enrollments`}
                onClick={() => router.push("/admin/courses")}
              />
              <StatCard
                label="Total revenue"
                value={formatMoney(dashboardData?.totalRevenue || 0)}
                icon={<CreditCard />}
                color="amber"
                helper={`${openTickets} open tickets`}
                onClick={() => router.push("/admin/payments")}
              />
            </>
          )}
        </div>

        {/* Teacher Availability Matrix Preview */}
        <SectionCard
          title="Teacher availability today"
          description={`${formatDate(todayKey)} · Manage open slots and class bookings`}
          action={
            <Link
              href="/admin/calendar"
              className="text-xs font-semibold text-[#9A3412] hover:underline inline-flex items-center gap-1"
            >
              Open calendar
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          }
        >
          {loading ? (
            <div className="space-y-2.5">
              <div className="shimmer h-12 rounded-xl" />
              <div className="shimmer h-12 rounded-xl" />
            </div>
          ) : (
            <AvailabilityGrid
              teachers={teachers.filter((t) => t.status !== "blocked").slice(0, 6)}
              availability={availability}
              classes={classes}
              courseMap={courseMap}
              dateKey={todayKey}
              startHour={15}
              hourCount={6}
              onSlotClick={() => router.push("/admin/calendar")}
              onClassClick={() => router.push("/admin/classes")}
              onTeacherClick={() => router.push("/admin/users")}
            />
          )}
        </SectionCard>

        {/* Lower Two-Column Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <SectionCard
            className="lg:col-span-7"
            title="Today's schedule"
            padded={false}
            action={
              <Link
                href="/admin/classes"
                className="text-xs font-semibold text-[#9A3412] hover:underline inline-flex items-center gap-1"
              >
                All classes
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
                title="No classes scheduled today"
                description="Use Schedule class to book a live session."
              />
            ) : (
              <div className="divide-y divide-[#F0EBE2]">
                {todayClasses.slice(0, 6).map((cls) => (
                  <Link
                    key={cls.id}
                    href="/admin/classes"
                    className="flex items-center gap-4 px-5 py-3.5 hover:bg-[#FAF7F2] transition-colors"
                  >
                    <span className="text-xs font-semibold text-[#1F1B18] tabular-nums w-24 shrink-0">
                      {cls.startTime ? formatTime(cls.startTime, timeZone, true) : "TBD"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#1F1B18] truncate">
                        {cls.title || courseMap[cls.courseId]?.title || "Live session"}
                      </p>
                      <p className="text-xs text-[#665E57] truncate mt-0.5">
                        {teacherMap[cls.teacherId]?.name || "Unassigned teacher"}
                        {courseMap[cls.courseId]?.title ? ` · ${courseMap[cls.courseId].title}` : ""}
                      </p>
                    </div>
                    <Badge variant={cls.status || "scheduled"}>{cls.status || "scheduled"}</Badge>
                  </Link>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard
            className="lg:col-span-5"
            title="Needs attention"
            padded={false}
          >
            {loading ? (
              <div className="p-5 space-y-3">
                <CardSkeleton lines={2} />
                <CardSkeleton lines={2} />
              </div>
            ) : attentionItems.length === 0 ? (
              <EmptyState
                icon={<CalendarDays />}
                title="All caught up"
                description="No pending applications, requests, or open support tickets."
              />
            ) : (
              <div className="divide-y divide-[#F0EBE2]">
                {attentionItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-center gap-3.5 px-5 py-3.5 hover:bg-[#FAF7F2] transition-colors"
                    >
                      <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.tone}`}>
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#1F1B18] truncate">{item.label}</p>
                        <p className="text-xs text-[#665E57] truncate">{item.desc}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#665E57] shrink-0" aria-hidden="true" />
                    </Link>
                  );
                })}
              </div>
            )}
          </SectionCard>
        </div>
      </div>
    </Layout>
  );
}
