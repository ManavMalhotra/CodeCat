"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  CreditCard,
  Download,
  TrendingUp,
  Clock,
  Lock,
} from "lucide-react";
import Layout from "@/components/Layout";
import {
  Badge,
  CardSkeleton,
  EmptyState,
  FilterTabs,
  SectionCard,
  StatCard,
  Table,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { usePlatformConfig } from "@/context/PlatformConfigContext";
import { getTeacherEarnings, getMonthlyEarnings, getTeacherClasses } from "@/services/api";
import { queryKeys, STALE } from "@/lib/queryClient";
import { downloadCsv, formatDate, parseTimestamp } from "@/lib/format";

export default function Earnings() {
  const { profile } = useAuth();
  const { formatMoney, defaultTeacherRate, currency, teacherEarningsEnabled } = usePlatformConfig();
  const earningsVisible =
    teacherEarningsEnabled !== false && profile?.earningsDisabled !== true;
  const [filter, setFilter] = useState("all");

  const earningsQ = useQuery({
    queryKey: queryKeys.teacherEarnings(profile?.id),
    enabled: Boolean(profile?.id && earningsVisible),
    queryFn: () => getTeacherEarnings().then((r) => r.data || null),
  });
  const monthlyQ = useQuery({
    queryKey: queryKeys.monthlyEarnings(profile?.id),
    enabled: Boolean(profile?.id && earningsVisible),
    queryFn: () => getMonthlyEarnings().then((r) => (Array.isArray(r.data) ? r.data : [])),
  });
  const classesQ = useQuery({
    queryKey: queryKeys.teacherClasses(profile?.id),
    enabled: Boolean(profile?.id && earningsVisible),
    queryFn: () => getTeacherClasses().then((r) => r.data || []),
    staleTime: STALE.LIVE,
  });

  const earnings = earningsQ.data || null;
  const monthly = monthlyQ.data || [];
  const classes = classesQ.data || [];
  const loading = earningsVisible && earningsQ.isLoading && classesQ.isLoading;

  const rate = Number(earnings?.ratePerClass ?? defaultTeacherRate ?? 500);
  const completedClasses = useMemo(
    () =>
      classes
        .filter((c) => c.status === "completed")
        .sort((a, b) => (parseTimestamp(b.startTime)?.getTime() ?? 0) - (parseTimestamp(a.startTime)?.getTime() ?? 0)),
    [classes]
  );

  const now = new Date();
  const thisMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const monthlyData = useMemo(() => {
    if (monthly.length > 0) return monthly;
    const map = {};
    completedClasses.forEach((cls) => {
      const d = parseTimestamp(cls.startTime);
      if (!d) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
      if (!map[key]) map[key] = { key, label, amount: 0, count: 0 };
      map[key].amount += rate;
      map[key].count += 1;
    });
    return Object.values(map).sort((a, b) => b.key.localeCompare(a.key));
  }, [monthly, completedClasses, rate]);

  const totalEarnings = earnings?.totalEarnings ?? completedClasses.length * rate;
  const thisMonthAmount =
    earnings?.monthlyEarnings ??
    (monthlyData.find((m) => m.key === thisMonthKey)?.amount || 0);
  const maxMonthAmount = Math.max(1, ...monthlyData.map((m) => Number(m.amount || 0)));

  const visibleRows = useMemo(() => {
    if (filter === "month") {
      return completedClasses.filter((c) => {
        const d = parseTimestamp(c.startTime);
        if (!d) return false;
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}` === thisMonthKey;
      });
    }
    return completedClasses;
  }, [completedClasses, filter, thisMonthKey]);

  const handleExportCsv = () => {
    downloadCsv(
      `codecat-teacher-earnings-${thisMonthKey}.csv`,
      ["Date", "Class", "Status", `Amount (${currency})`],
      visibleRows.map((c) => [
        c.startTime ? formatDate(c.startTime, { year: "numeric", month: "short", day: "numeric" }) : "TBD",
        c.title || "Class session",
        "Completed",
        rate,
      ])
    );
  };

  const columns = [
    {
      key: "title",
      label: "Class",
      render: (val) => <span className="font-medium text-[#1F1B18]">{val || "Class session"}</span>,
    },
    {
      key: "startTime",
      label: "Date",
      render: (val) => (
        <span className="text-xs text-[#665E57] tabular-nums">{val ? formatDate(val) : "TBD"}</span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: () => <Badge variant="completed">Completed</Badge>,
    },
    {
      key: "amount",
      label: "Estimated amount",
      className: "text-right",
      cellClassName: "text-right font-semibold text-[#166534] tabular-nums",
      render: () => formatMoney(rate),
    },
  ];

  if (!earningsVisible) {
    return (
      <Layout title="Earnings" subtitle="Teacher earnings visibility">
        <div className="surface-card">
          <EmptyState
            icon={<Lock />}
            title="Earnings are currently disabled"
            description="Your administrator has turned off earnings reporting for this account. Contact an admin if you have questions."
            action={
              <Link href="/teacher/dashboard" className="btn-primary">
                Back to overview
              </Link>
            }
          />
        </div>
      </Layout>
    );
  }

  return (
    <Layout
      title="Earnings"
      subtitle={`Estimated at ${formatMoney(rate)} per completed class (${currency})`}
      actions={
        <button
          type="button"
          onClick={handleExportCsv}
          disabled={visibleRows.length === 0}
          className="btn-secondary disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Export CSV
        </button>
      }
    >
      <div className="space-y-6">
        {!earnings && !loading && (
          <div className="rounded-xl bg-[#FFF0E5] border border-[#F5D6BE] px-4 py-3 text-xs text-[#7C2D12]">
            Automated payout settlement is not yet connected. Figures below are estimated from completed classes using the platform default rate ({formatMoney(rate)} / class).
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
          ) : (
            <>
              <StatCard label="Total earnings" value={formatMoney(totalEarnings)} icon={<CreditCard />} color="brand" />
              <StatCard label="This month" value={formatMoney(thisMonthAmount)} icon={<TrendingUp />} color="emerald" />
              <StatCard label="Classes completed" value={completedClasses.length} icon={<CheckCircle2 />} color="indigo" />
              <StatCard label="Rate per class" value={formatMoney(rate)} icon={<Clock />} color="amber" />
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <SectionCard className="lg:col-span-5" title="Monthly breakdown">
            {loading ? (
              <div className="space-y-3">
                <CardSkeleton lines={2} />
                <CardSkeleton lines={2} />
              </div>
            ) : monthlyData.length === 0 ? (
              <EmptyState
                icon={<TrendingUp />}
                title="No completed classes yet"
                description="Mark scheduled classes complete to see monthly totals here."
              />
            ) : (
              <div className="space-y-3.5">
                {monthlyData.slice(0, 8).map((m) => (
                  <div key={m.key || m.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#524B45]">{m.label}</span>
                      <span className="font-semibold text-[#1F1B18] tabular-nums">
                        {formatMoney(m.amount)}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#EFE9E0] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#C2410C]"
                        style={{ width: `${Math.round((Number(m.amount || 0) / maxMonthAmount) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard
            className="lg:col-span-7"
            title="Completed sessions"
            padded={false}
            action={
              <FilterTabs
                tabs={[
                  { id: "all", label: "All", count: completedClasses.length },
                  { id: "month", label: "This month" },
                ]}
                active={filter}
                onChange={setFilter}
              />
            }
          >
            {loading ? (
              <div className="p-5 space-y-3">
                <CardSkeleton lines={2} />
                <CardSkeleton lines={2} />
              </div>
            ) : (
              <Table
                columns={columns}
                data={visibleRows}
                emptyIcon={<CreditCard />}
                emptyText="No completed classes in this view."
              />
            )}
          </SectionCard>
        </div>
      </div>
    </Layout>
  );
}
