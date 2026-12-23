"use client";

import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, RefreshCw, UserPlus, Phone, Briefcase, Award } from "lucide-react";
import toast from "react-hot-toast";
import Layout from "@/components/Layout";
import { Avatar, Badge, CardSkeleton, EmptyState, Modal } from "@/components/ui";
import { getTeacherRequests, approveTeacherRequest, rejectTeacherRequest } from "@/services/api";
import { queryKeys, STALE } from "@/lib/queryClient";

export default function TeacherRequests() {
  const queryClient = useQueryClient();
  const [processingId, setProcessingId] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [approvalForm, setApprovalForm] = useState({ password: "", confirmPassword: "" });

  const { data: requests = [], isLoading: loading } = useQuery({
    queryKey: queryKeys.teacherRequests,
    queryFn: () => getTeacherRequests().then((r) => r.data || []),
    staleTime: STALE.LIVE,
  });

  const generatePassword = () => {
    const charset = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%";
    let password = "";
    for (let i = 0; i < 12; i += 1) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    setApprovalForm({ password, confirmPassword: password });
  };

  const openApprovalModal = (request) => {
    setSelectedRequest(request);
    generatePassword();
  };

  const closeApprovalModal = () => {
    setSelectedRequest(null);
    setApprovalForm({ password: "", confirmPassword: "" });
  };

  const handleReject = async (id) => {
    if (!window.confirm("Reject this teacher application?")) return;
    setProcessingId(id);
    try {
      await rejectTeacherRequest(id);
      toast.success("Application rejected");
      queryClient.setQueryData(queryKeys.teacherRequests, (prev = []) =>
        prev.filter((req) => req.id !== id)
      );
    } catch (err) {
      toast.error(err.message || "Failed to reject request");
    } finally {
      setProcessingId(null);
    }
  };

  const handleApprovalSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRequest) return;
    if (!approvalForm.password || approvalForm.password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }
    if (approvalForm.password !== approvalForm.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setProcessingId(selectedRequest.id);
    try {
      await approveTeacherRequest(selectedRequest.id, {
        name: selectedRequest.name,
        email: selectedRequest.email,
        password: approvalForm.password,
      });
      toast.success("Teacher account created and approved");
      queryClient.setQueryData(queryKeys.teacherRequests, (prev = []) =>
        prev.filter((req) => req.id !== selectedRequest.id)
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.allUsers });
      closeApprovalModal();
    } catch (err) {
      toast.error(err.message || "Failed to approve request");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <Layout
      title="Teacher requests"
      subtitle={`${requests.length} pending ${requests.length === 1 ? "application" : "applications"}`}
    >
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : requests.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            icon={<UserPlus />}
            title="No pending applications"
            description="New teacher applications submitted from the Teach page will appear here."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {requests.map((req) => (
            <article key={req.id} className="surface-card p-5 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={req.name} role="teacher" size="md" tone={0} />
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-[#1F1B18] truncate">{req.name}</h2>
                    <p className="text-xs text-[#665E57] truncate">{req.email}</p>
                  </div>
                </div>
                <Badge variant="pending">Pending</Badge>
              </div>

              <div className="space-y-1.5 text-sm text-[#524B45]">
                {req.phone && (
                  <p className="flex items-center gap-2 text-xs">
                    <Phone className="w-3.5 h-3.5 text-[#665E57]" aria-hidden="true" />
                    {req.phone}
                  </p>
                )}
                {req.skills && (
                  <p className="flex items-center gap-2 text-xs">
                    <Award className="w-3.5 h-3.5 text-[#665E57]" aria-hidden="true" />
                    {req.skills}
                  </p>
                )}
                {req.experience && (
                  <p className="flex items-center gap-2 text-xs">
                    <Briefcase className="w-3.5 h-3.5 text-[#665E57]" aria-hidden="true" />
                    {req.experience}
                  </p>
                )}
                {req.bio && (
                  <p className="text-xs text-[#524B45] leading-relaxed pt-1">{req.bio}</p>
                )}
              </div>

              <div className="flex items-center gap-2.5 pt-3 mt-auto border-t border-[#EFE9E0]">
                <button
                  type="button"
                  onClick={() => openApprovalModal(req)}
                  disabled={Boolean(processingId)}
                  className="btn-primary flex-1 justify-center"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => handleReject(req.id)}
                  disabled={Boolean(processingId)}
                  className="btn-ghost flex-1 justify-center text-[#B91C1C] hover:bg-[#FEF2F2]"
                >
                  {processingId === req.id ? "Rejecting..." : "Reject"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedRequest)}
        onClose={closeApprovalModal}
        title="Approve teacher account"
        subtitle={selectedRequest ? `Set an initial password for ${selectedRequest.name}` : ""}
      >
        {selectedRequest && (
          <form onSubmit={handleApprovalSubmit} className="space-y-4">
            <div>
              <label htmlFor="tr-email" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Email
              </label>
              <input
                id="tr-email"
                type="email"
                value={selectedRequest.email}
                disabled
                className="input-field bg-[#FAF7F2] text-[#665E57] cursor-not-allowed"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="tr-pass" className="text-sm font-medium text-[#1F1B18]">
                  Temporary password
                </label>
                <button
                  type="button"
                  onClick={generatePassword}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A3412] hover:underline"
                >
                  <RefreshCw className="w-3 h-3" aria-hidden="true" />
                  Generate
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  id="tr-pass"
                  type="text"
                  value={approvalForm.password}
                  onChange={(e) => setApprovalForm((p) => ({ ...p, password: e.target.value }))}
                  className="input-field font-mono text-sm"
                  required
                />
                <button
                  type="button"
                  aria-label="Copy password"
                  onClick={() => {
                    navigator.clipboard.writeText(approvalForm.password);
                    toast.success("Password copied");
                  }}
                  className="btn-secondary shrink-0 px-3"
                >
                  <Copy className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="tr-confirm" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Confirm password
              </label>
              <input
                id="tr-confirm"
                type="password"
                value={approvalForm.confirmPassword}
                onChange={(e) => setApprovalForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                className="input-field"
                required
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button type="button" onClick={closeApprovalModal} className="btn-ghost">
                Cancel
              </button>
              <button type="submit" disabled={Boolean(processingId)} className="btn-primary">
                {processingId ? "Creating..." : "Create & approve"}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </Layout>
  );
}
