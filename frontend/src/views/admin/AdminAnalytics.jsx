"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Users, BookOpen, CreditCard, CheckCircle2, BarChart3 } from "lucide-react";
import Layout from "@/components/Layout";
import { CardSkeleton, EmptyState, SectionCard, StatCard } from "@/components/ui";
import { usePlatformConfig } from "@/context/PlatformConfigContext";
import { getAnalytics, getEnrollmentStats } from "@/services/api";
import { queryKeys } from "@/lib/queryClient";
import { TEACHER_EARNINGS_UI } from "@/lib/features";
import { formatDate } from "@/lib/format";

export default function AdminAnalytics() {
  const { formatMoney } = usePlatformConfig();

  const analyticsQ = useQuery({
    queryKey: queryKeys.analytics,
    queryFn: () => getAnalytics().then((r) => r.data || {}),
  });
  const enrollStatsQ = useQuery({
    queryKey: queryKeys.enrollmentStats,
    queryFn: () => getEnrollmentStats().then((r) => r.data || null),
  });

  const stats = analyticsQ.data || {};
  const enrollStats = enrollStatsQ.data || null;
  const loading = analyticsQ.isLoading && enrollStatsQ.isLoading;

  const labels = enrollStats?.dailyLabels || [];
  const counts = enrollStats?.dailyCounts || [];
  const maxCount = Math.max(1, ...counts);

  return (
    <Layout
      title="Analytics"
      subtitle="Live platform metrics calculated directly from Firestore records"
    >
      {loading ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
          <CardSkeleton lines={3} />
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <StatCard
              label="Total revenue"
              value={formatMoney(stats?.totalRevenue || 0)}
              icon={<CreditCard />}
              color="brand"
              helper={
                TEACHER_EARNINGS_UI
                  ? `${formatMoney(stats?.totalPaidToTeachers || 0)} paid to teachers`
                  : undefined
              }
            />
            <StatCard
              label="Active students"
              value={stats?.activeStudents ?? 0}
              icon={<Users />}
              color="indigo"
              helper={`${stats?.activeTeachers ?? 0} active teachers`}
            />
            <StatCard
              label="Total courses"
              value={stats?.totalCourses ?? 0}
              icon={<BookOpen />}
              color="emerald"
              helper={`${stats?.totalEnrollments ?? 0} total enrollments`}
            />
            <StatCard
              label="Class completion"
              value={`${stats?.completionRate ?? 0}%`}
              icon={<CheckCircle2 />}
              color="amber"
              helper={`${stats?.completedClasses ?? 0} of ${stats?.totalClasses ?? 0} classes`}
            />
          </div>

          <SectionCard
            title="Enrollments over the last 7 days"
            description={
              enrollStats
                ? `${enrollStats.weeklyCount ?? 0} this week · ${enrollStats.monthlyCount ?? 0} in the last 30 days`
                : "Daily enrollment volume"
            }
          >
            {labels.length === 0 ? (
              <EmptyState
                icon={<BarChart3 />}
                title="No enrollment trend data yet"
                description="Daily chart bars appear automatically once students enroll."
              />
            ) : (
              <div className="pt-4">
                <div className="h-52 flex items-end justify-between gap-3">
                  {labels.map((label, idx) => {
                    const count = Number(counts[idx] || 0);
                    const pct = count > 0 ? Math.max(8, Math.round((count / maxCount) * 100)) : 2;
                    return (
                      <div key={label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                        <span className="text-xs font-semibold text-[#524B45] tabular-nums">
                          {count}
                        </span>
                        <div className="w-full max-w-[44px] h-full flex items-end bg-[#FAF7F2] rounded-lg overflow-hidden">
                          <div
                            className={`w-full rounded-t-lg transition-all duration-300 ${
                              count > 0 ? "bg-[#C2410C]" : "bg-[#E6DFD5]"
                            }`}
                            style={{ height: `${pct}%` }}
                            title={`${label}: ${count}`}
                          />
                        </div>
                        <span className="text-[11px] text-[#665E57] tabular-nums">
                          {formatDate(label, { weekday: "short" })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </SectionCard>
        </div>
      )}
    </Layout>
  );
}
