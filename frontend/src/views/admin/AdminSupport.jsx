"use client";

import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Headphones, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import Layout from "@/components/Layout";
import {
  Badge,
  CardSkeleton,
  FilterTabs,
  Modal,
  SectionCard,
  StatCard,
  Table,
} from "@/components/ui";
import {
  getSupportTickets,
  updateSupportTicket,
  deleteSupportTicket,
} from "@/services/api";
import { queryKeys, STALE } from "@/lib/queryClient";
import { formatDateTime } from "@/lib/format";

export default function AdminSupport() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [selectedTicket, setSelectedTicket] = useState(null);

  const { data: tickets = [], isLoading: loading, refetch } = useQuery({
    queryKey: queryKeys.supportTickets("all"),
    queryFn: () => getSupportTickets().then((r) => r.data || []),
    staleTime: STALE.LIVE,
  });

  const loadTickets = () => refetch();

  const openCount = tickets.filter((t) => t.status === "open").length;
  const resolvedCount = tickets.filter((t) => t.status === "resolved").length;

  const filtered = useMemo(() => {
    if (filter === "all") return tickets;
    return tickets.filter((t) => t.status === filter);
  }, [tickets, filter]);

  const handleResolve = async (id) => {
    try {
      await updateSupportTicket(id, { status: "resolved" });
      toast.success("Ticket resolved");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.supportTickets("all") }),
        queryClient.invalidateQueries({ queryKey: queryKeys.adminDashboard }),
      ]);
    } catch {
      toast.error("Failed to update ticket");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this resolved ticket?")) return;
    try {
      await deleteSupportTicket(id);
      toast.success("Ticket deleted");
      setSelectedTicket(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.supportTickets("all") }),
        queryClient.invalidateQueries({ queryKey: queryKeys.adminDashboard }),
      ]);
    } catch {
      toast.error("Failed to delete ticket");
    }
  };

  const columns = [
    {
      key: "subject",
      label: "Subject",
      render: (val) => <span className="font-semibold text-[#1F1B18]">{val}</span>,
    },
    {
      key: "raiser",
      label: "From",
      render: (_, row) =>
        row.raiser?.name ? (
          <div>
            <div className="text-sm font-medium text-[#1F1B18]">{row.raiser.name}</div>
            <div className="text-xs text-[#665E57]">{row.raiser.email || row.userEmail}</div>
          </div>
        ) : (
          <span className="text-xs text-[#665E57]">{row.userEmail || row.userId || "Unknown"}</span>
        ),
    },
    {
      key: "createdAt",
      label: "Created",
      render: (val) => (
        <span className="text-xs text-[#665E57] tabular-nums">{val ? formatDateTime(val) : "—"}</span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (val) => <Badge variant={(val || "open").toLowerCase()}>{val || "open"}</Badge>,
    },
    {
      key: "actions",
      label: "",
      className: "text-right",
      cellClassName: "text-right",
      render: (_, row) => (
        <div className="inline-flex items-center gap-1.5">
          <button type="button" onClick={() => setSelectedTicket(row)} className="btn-secondary">
            View
          </button>
          {row.status === "open" ? (
            <button type="button" onClick={() => handleResolve(row.id)} className="btn-primary">
              Resolve
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleDelete(row.id)}
              className="btn-ghost text-[#B91C1C] hover:bg-[#FEF2F2]"
            >
              Delete
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <Layout
      title="Support"
      subtitle={`${openCount} open · ${resolvedCount} resolved`}
      actions={
        <button type="button" onClick={loadTickets} className="btn-secondary">
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          Refresh
        </button>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <StatCard label="Total tickets" value={tickets.length} icon={<Headphones />} color="brand" />
          <StatCard label="Open" value={openCount} color={openCount > 0 ? "amber" : "neutral"} />
          <StatCard label="Resolved" value={resolvedCount} color="emerald" />
        </div>

        <FilterTabs
          tabs={[
            { id: "all", label: "All", count: tickets.length },
            { id: "open", label: "Open", count: openCount },
            { id: "resolved", label: "Resolved", count: resolvedCount },
          ]}
          active={filter}
          onChange={setFilter}
        />

        <SectionCard padded={false}>
          {loading ? (
            <div className="p-5 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} lines={2} />)}
            </div>
          ) : (
            <Table
              columns={columns}
              data={filtered}
              emptyIcon={<Headphones />}
              emptyText="No support tickets in this view."
            />
          )}
        </SectionCard>
      </div>

      <Modal
        isOpen={Boolean(selectedTicket)}
        onClose={() => setSelectedTicket(null)}
        title={selectedTicket?.subject || "Ticket details"}
        subtitle={selectedTicket?.createdAt ? formatDateTime(selectedTicket.createdAt) : undefined}
      >
        {selectedTicket && (
          <div className="space-y-4">
            <Badge variant={(selectedTicket.status || "open").toLowerCase()}>
              {selectedTicket.status || "open"}
            </Badge>
            <p className="text-sm text-[#1F1B18] leading-relaxed whitespace-pre-wrap">
              {selectedTicket.message}
            </p>
            <div className="border-t border-[#EFE9E0] pt-3">
              <div className="text-xs font-semibold text-[#665E57]">Submitted by</div>
              <div className="text-sm text-[#1F1B18] mt-0.5">
                {selectedTicket.raiser?.name || selectedTicket.userEmail || selectedTicket.userId || "Unknown"}
              </div>
              {selectedTicket.raiser?.email && (
                <div className="text-xs text-[#665E57]">{selectedTicket.raiser.email}</div>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              {selectedTicket.status === "open" && (
                <button
                  type="button"
                  onClick={() => {
                    handleResolve(selectedTicket.id);
                    setSelectedTicket(null);
                  }}
                  className="btn-primary"
                >
                  Mark resolved
                </button>
              )}
              <button type="button" onClick={() => setSelectedTicket(null)} className="btn-ghost">
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
}
