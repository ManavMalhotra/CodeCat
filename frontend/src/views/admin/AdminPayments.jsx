"use client";

import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CreditCard, Download, TrendingUp, ArrowUpRight, Receipt } from "lucide-react";
import Layout from "@/components/Layout";
import {
  Badge,
  CardSkeleton,
  FilterTabs,
  SectionCard,
  StatCard,
  Table,
} from "@/components/ui";
import { usePlatformConfig } from "@/context/PlatformConfigContext";
import { getPayments, getPaymentSummary, getTeacherPayouts } from "@/services/api";
import { queryKeys } from "@/lib/queryClient";
import { TEACHER_EARNINGS_UI } from "@/lib/features";
import { downloadCsv, formatDate } from "@/lib/format";

export default function AdminPayments() {
  const { formatMoney, currency } = usePlatformConfig();
  const [tab, setTab] = useState("all");

  const txQ = useQuery({
    queryKey: queryKeys.payments,
    queryFn: () => getPayments().then((r) => r.data || []),
  });
  const sumQ = useQuery({
    queryKey: queryKeys.paymentSummary,
    queryFn: () => getPaymentSummary().then((r) => r.data || null),
  });
  const payQ = useQuery({
    queryKey: queryKeys.teacherPayouts,
    enabled: TEACHER_EARNINGS_UI,
    queryFn: () => getTeacherPayouts().then((r) => r.data || []),
  });

  const transactions = txQ.data || [];
  const summary = sumQ.data || null;
  const payouts = payQ.data || [];
  const loading = txQ.isLoading && sumQ.isLoading && (!TEACHER_EARNINGS_UI || payQ.isLoading);

  const currentMonthKey = useMemo(() => {
    const d = new Date();
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  }, []);

  const visibleRows = useMemo(() => {
    if (tab === "payouts") return payouts;
    return transactions;
  }, [tab, transactions, payouts]);

  const totalRevenue = Number(summary?.totalRevenue ?? transactions.reduce((s, t) => s + Number(t.amount || 0), 0));
  const totalPaid = Number(summary?.totalPaidToTeachers ?? 0);
  const monthRev = Number(summary?.monthlyRevenue?.[currentMonthKey] ?? 0);

  const handleExport = () => {
    downloadCsv(
      `codecat-payments-${currentMonthKey}.csv`,
      ["ID", "Date", "Description", `Amount (${currency})`, "Status"],
      visibleRows.map((row) => [
        row.id || "",
        row.timestamp || row.date ? formatDate(row.timestamp || row.date, { year: "numeric", month: "short", day: "numeric" }) : "",
        row.description || (row.type === "payout" ? "Teacher payout" : "Course payment"),
        Number(row.amount || 0),
        row.status || "",
      ])
    );
  };

  const columns = [
    {
      key: "date",
      label: "Date",
      render: (val, row) => {
        const ts = row.timestamp || val;
        return (
          <span className="text-xs text-[#665E57] tabular-nums">
            {ts ? formatDate(ts, { day: "numeric", month: "short", year: "numeric" }) : "—"}
          </span>
        );
      },
    },
    {
      key: "description",
      label: "Description",
      render: (val, row) => (
        <div>
          <div className="font-medium text-[#1F1B18]">
            {val || (row.type === "payout" ? "Teacher payout" : "Transaction")}
          </div>
          <div className="text-xs text-[#665E57] font-mono">{row.id}</div>
        </div>
      ),
    },
    {
      key: "amount",
      label: "Amount",
      cellClassName: "font-semibold tabular-nums text-[#1F1B18]",
      render: (val) => formatMoney(val),
    },
    {
      key: "status",
      label: "Status",
      render: (val) => <Badge variant={(val || "pending").toLowerCase()}>{val || "recorded"}</Badge>,
    },
  ];

  return (
    <Layout
      title="Payments"
      subtitle={`Platform transactions${TEACHER_EARNINGS_UI ? " and teacher payouts" : ""} (${currency})`}
      actions={
        <button
          type="button"
          onClick={handleExport}
          disabled={visibleRows.length === 0}
          className="btn-secondary disabled:opacity-50"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Export CSV
        </button>
      }
    >
      <div className="space-y-5">
        <div className="rounded-xl bg-[#FFF0E5] border border-[#F5D6BE] px-4 py-3 text-xs text-[#7C2D12]">
          Online payment gateway checkout is not yet wired in this MVP. This screen displays stored Firestore ledger records directly.
        </div>

        <div className={`grid grid-cols-2 ${TEACHER_EARNINGS_UI ? "lg:grid-cols-4" : "lg:grid-cols-3"} gap-3.5`}>
          {loading ? (
            Array.from({ length: TEACHER_EARNINGS_UI ? 4 : 3 }).map((_, i) => <CardSkeleton key={i} />)
          ) : (
            <>
              <StatCard label="Total revenue" value={formatMoney(totalRevenue)} icon={<TrendingUp />} color="emerald" />
              {TEACHER_EARNINGS_UI && (
                <StatCard label="Paid to teachers" value={formatMoney(totalPaid)} icon={<ArrowUpRight />} color="amber" helper={`${payouts.length} payouts`} />
              )}
              <StatCard label="This month" value={formatMoney(monthRev)} icon={<CreditCard />} color="brand" />
              <StatCard label="Ledger records" value={transactions.length} icon={<Receipt />} color="indigo" />
            </>
          )}
        </div>

        {TEACHER_EARNINGS_UI && (
          <FilterTabs
            tabs={[
              { id: "all", label: "All records", count: transactions.length },
              { id: "payouts", label: "Teacher payouts", count: payouts.length },
            ]}
            active={tab}
            onChange={setTab}
          />
        )}

        <SectionCard padded={false}>
          {loading ? (
            <div className="p-5 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} lines={2} />)}
            </div>
          ) : (
            <Table
              columns={columns}
              data={visibleRows}
              emptyIcon={<CreditCard />}
              emptyText="No payment records found in the ledger yet."
            />
          )}
        </SectionCard>
      </div>
    </Layout>
  );
}
