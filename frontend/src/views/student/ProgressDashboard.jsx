"use client";

import React from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Award, BookOpen, CheckCircle2, Clock, TrendingUp, User, ArrowRight } from "lucide-react";
import Layout from "@/components/Layout";
import ProgressBar from "@/components/ProgressBar";
import { Badge, CardSkeleton, EmptyState, StatCard } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { getMyCourses } from "@/services/api";
import { queryKeys } from "@/lib/queryClient";
import { fetchCourseProgressMap } from "@/lib/queries";

export default function ProgressDashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const coursesQ = useQuery({
    queryKey: queryKeys.myCourses(user?.uid),
    enabled: Boolean(user?.uid),
    queryFn: () => getMyCourses().then((r) => r.data || []),
  });
  const courses = coursesQ.data || [];
  const courseIdsKey = courses.map((c) => c.id).join(",");

  const progressQ = useQuery({
    queryKey: queryKeys.courseProgressMap(user?.uid, courseIdsKey),
    enabled: Boolean(user?.uid) && courses.length > 0,
    queryFn: () => fetchCourseProgressMap(queryClient, user.uid, courses),
  });
  const courseProgress = progressQ.data || {};
  const loading = coursesQ.isLoading;

  const completedCourses = courses.filter(
    (c) => (courseProgress[c.id]?.progressPercentage || 0) >= 100
  ).length;
  const inProgressCourses = Math.max(0, courses.length - completedCourses);
  const totalLessonsDone = Object.values(courseProgress).reduce(
    (sum, p) => sum + (p?.completedLessons || 0),
    0
  );
  const avgProgress =
    courses.length > 0
      ? Math.round(
          courses.reduce((s, c) => s + (courseProgress[c.id]?.progressPercentage || 0), 0) /
            courses.length
        )
      : 0;

  return (
    <Layout
      title="My progress"
      subtitle="Track lesson completion across every enrolled course"
    >
      {loading ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
          <CardSkeleton lines={3} />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Enrolled courses" value={courses.length} icon={<BookOpen />} color="brand" />
            <StatCard label="Completed courses" value={completedCourses} icon={<CheckCircle2 />} color="emerald" />
            <StatCard label="Lessons completed" value={totalLessonsDone} icon={<TrendingUp />} color="indigo" />
            <StatCard label="Average progress" value={`${avgProgress}%`} icon={<Award />} color="amber" helper={`${inProgressCourses} in progress`} />
          </div>

          {courses.length === 0 ? (
            <div className="surface-card">
              <EmptyState
                icon={<TrendingUp />}
                title="No courses in progress yet"
                description="Enroll in a course to track lessons, milestones, and completion certificates."
                action={
                  <Link href="/student/courses" className="btn-primary">
                    Browse courses
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="space-y-4">
              {courses.map((course) => {
                const progress = courseProgress[course.id] || {
                  totalLessons: 0,
                  completedLessons: 0,
                  progressPercentage: 0,
                };
                const pct = Math.round(progress.progressPercentage || 0);
                const done = pct >= 100;

                return (
                  <article key={course.id} className="surface-card p-5 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1.5">
                          <h2 className="text-base font-semibold text-[#1F1B18]">{course.title}</h2>
                          <Badge variant={done ? "completed" : "scheduled"}>
                            {done ? "Completed" : "In progress"}
                          </Badge>
                        </div>
                        {course.description && (
                          <p className="text-sm text-[#524B45] line-clamp-2">{course.description}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#665E57] mt-2.5 tabular-nums">
                          {course.teacherName && (
                            <span className="inline-flex items-center gap-1">
                              <User className="w-3.5 h-3.5" aria-hidden="true" />
                              {course.teacherName}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                            {progress.completedLessons} / {progress.totalLessons} lessons
                          </span>
                          {course.duration > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                              {course.duration} hrs
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-left sm:text-right shrink-0">
                        <div className="text-2xl font-semibold text-[#1F1B18] tabular-nums">{pct}%</div>
                        <p className="text-xs text-[#665E57]">
                          {done ? "Certificate ready soon" : "Complete all lessons"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <ProgressBar progress={pct} color={done ? "success" : "brand"} height="h-2.5" />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-[#665E57] inline-flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
                        {done
                          ? "All lessons complete. Automated certificate download is coming soon."
                          : "Finish all lessons in this course to unlock certificate eligibility."}
                      </span>
                      <Link href={`/course-learning/${course.id}`} className="btn-secondary">
                        {done ? "Review course" : "Continue learning"}
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </Layout>
  );
}
