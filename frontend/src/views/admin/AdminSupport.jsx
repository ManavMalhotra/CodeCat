"use client";

import React, { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import { getSupportTickets, updateSupportTicket, deleteSupportTicket } from "../../services/api";
import { CardSkeleton, EmptyState, Badge, Modal } from "../../components/ui";
import toast from "react-hot-toast";

export default function AdminSupport() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showResolvedOnly, setShowResolvedOnly] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const res = await getSupportTickets();
        setTickets(res.data || []);
      } catch (err) {
        toast.error("Failed to load support tickets");
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, []);

  const refresh = async () => {
    setLoading(true);
    try {
      const res = await getSupportTickets();
      setTickets(res.data || []);
    } catch (e) {
      toast.error("Failed to refresh tickets");
    } finally { setLoading(false); }
  };

  const handleResolve = async (id) => {
    try {
      await updateSupportTicket(id, { status: "resolved" });
      toast.success("Ticket marked resolved");
      await refresh();
    } catch (e) {
      toast.error("Failed to update ticket");
    }
  };

  const openCount = tickets.filter((t) => t.status === "open").length;
  const resolvedCount = tickets.filter((t) => t.status === "resolved").length;

  return (
    <>
    <Layout
      title="Support Tickets"
      subtitle={`${tickets.length} ticket${tickets.length !== 1 ? "s" : ""} (${openCount} open)`}
    >
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-xl border border-light-border">
            <p className="text-light-text-secondary text-sm mb-2">Total Tickets</p>
            <h3 className="text-3xl font-bold text-brand-700">{tickets.length}</h3>
          </div>
          <div className="glass-card p-6 rounded-xl border border-light-border">
            <p className="text-light-text-secondary text-sm mb-2">Open Issues</p>
            <h3 className="text-3xl font-bold text-brand-700">{openCount}</h3>
          </div>
          <div className="glass-card p-6 rounded-xl border border-light-border">
            <p className="text-light-text-secondary text-sm mb-2">Resolved</p>
            <h3 className="text-3xl font-bold text-emerald-700">{resolvedCount}</h3>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div />
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setShowResolvedOnly(s => !s); }}
              className="px-4 py-2 rounded-xl border border-light-border bg-light-card text-light-text hover:bg-light-hover text-sm font-medium transition-colors"
            >
              {showResolvedOnly ? 'Show All' : 'Show Resolved'}
            </button>
            <button
              onClick={refresh}
              className="px-4 py-2 rounded-xl border border-light-border bg-light-card text-light-text hover:bg-light-hover text-sm font-medium transition-colors"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* Tickets Table */}
        {loading ? (
          <div className="space-y-3">
            {Array(5).fill(0).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : tickets.length === 0 ? (
          <EmptyState icon="🎧" title="No support tickets" description="All issues are resolved" />
        ) : (
          <div className="glass-card overflow-hidden border border-light-border">
            <table className="w-full text-left">
              <thead className="bg-light-hover/50 text-xs uppercase text-light-text-secondary font-semibold">
                <tr>
                  <th className="px-6 py-4 text-light-text">Subject</th>
                  <th className="px-6 py-4">From</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 w-44">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-border">
                {tickets.filter(t => showResolvedOnly ? t.status === 'resolved' : true).map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-light-hover transition-all transform hover:scale-[1.005]">
                    <td className="px-6 py-5 font-medium text-light-text">{ticket.subject}</td>
                    <td className="px-6 py-5 text-light-text-secondary">
                      {ticket.raiser?.name ? (
                        <div>
                          <div className="font-medium text-light-text">{ticket.raiser.name}</div>
                          <div className="text-xs text-light-text-secondary">{ticket.raiser.email || ticket.userEmail}</div>
                        </div>
                      ) : (
                        (ticket.userEmail || ticket.userId || "Unknown")
                      )}
                    </td>
                    <td className="px-6 py-5 text-slate-500 text-sm">{ticket.createdAt ? new Date(ticket.createdAt).toLocaleString() : "N/A"}</td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <Badge variant={ticket.status === "open" ? "warning" : "success"}>
                          {ticket.status}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => { setSelectedTicket(ticket); setShowDetailModal(true); }}
                          className="px-3 py-1.5 rounded-lg border border-light-border bg-light-card text-light-text hover:bg-light-hover text-xs font-semibold transition-colors"
                        >
                          View
                        </button>
                        {ticket.status === "open" && (
                          <button
                            onClick={() => handleResolve(ticket.id)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 text-xs font-semibold transition-colors"
                          >
                            Mark Resolved
                          </button>
                        )}
                        {ticket.status === 'resolved' && (
                          <button onClick={async () => {
                            // confirm before deleting
                            const ok = window.confirm('Delete this resolved ticket?');
                            if (!ok) return;
                            try {
                              await deleteSupportTicket(ticket.id);
                              toast.success('Deleted ticket');
                              await refresh();
                            } catch (e) { toast.error('Failed to delete ticket'); }
                          }} className="btn-ghost text-xs text-red-700">Delete</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
    <Modal isOpen={showDetailModal} onClose={() => setShowDetailModal(false)} title="Ticket details">
      {selectedTicket ? (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-light-text">{selectedTicket.subject}</h3>
            <p className="text-sm text-light-text-secondary">{selectedTicket.createdAt ? new Date(selectedTicket.createdAt).toLocaleString() : 'N/A'}</p>
          </div>
          <div>
            <p className="text-light-text-secondary">{selectedTicket.message}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium">From</h4>
            {selectedTicket.raiser ? (
              <div className="text-light-text">
                <div className="font-medium">{selectedTicket.raiser.name}</div>
                <div className="text-xs text-light-text-secondary">{selectedTicket.raiser.email}</div>
              </div>
            ) : (
              <div className="text-xs text-light-text-secondary">{selectedTicket.userEmail || selectedTicket.userId || 'Unknown'}</div>
            )}
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowDetailModal(false)} className="btn-ghost">Close</button>
          </div>
        </div>
      ) : null}
    </Modal>
    </>
  );
}
