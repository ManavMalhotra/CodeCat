"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Users, ShieldBan, CheckCircle2, Search, UserPlus, BookOpen, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";
import Layout from "@/components/Layout";
import {
  Avatar,
  Badge,
  CardSkeleton,
  FilterTabs,
  Modal,
  SectionCard,
  StatCard,
  Table,
} from "@/components/ui";
import {
  getAllUsers,
  blockUser,
  unblockUser,
  setUserEarningsDisabled,
} from "@/services/api";
import { queryKeys } from "@/lib/queryClient";
import { TEACHER_EARNINGS_UI } from "@/lib/features";

export default function AdminUsers() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("students");
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  const { data: allUsers = [], isLoading: loading } = useQuery({
    queryKey: queryKeys.allUsers,
    queryFn: () => getAllUsers().then((r) => r.data || []),
  });

  const { students, teachers, blockedUsers, totalActive } = useMemo(() => {
    const s = [];
    const t = [];
    const b = [];
    let active = 0;
    allUsers.forEach((u) => {
      if (u.role === "student") s.push(u);
      if (u.role === "teacher") t.push(u);
      if (u.status === "blocked") b.push(u);
      if (u.status === "active") active += 1;
    });
    return { students: s, teachers: t, blockedUsers: b, totalActive: active };
  }, [allUsers]);

  const handleToggleBlock = async (user) => {
    try {
      if (user.status === "blocked") {
        await unblockUser(user.id);
        toast.success(`${user.name || "User"} unblocked`);
      } else {
        await blockUser(user.id);
        toast.success(`${user.name || "User"} blocked`);
      }
      await queryClient.invalidateQueries({ queryKey: queryKeys.allUsers });
    } catch {
      toast.error("Failed to update account status");
    }
  };

  const handleToggleEarnings = async (user) => {
    const nextDisabled = !Boolean(user.earningsDisabled);
    try {
      await setUserEarningsDisabled(user.id, nextDisabled);
      toast.success(
        nextDisabled
          ? `Earnings hidden for ${user.name || "teacher"}`
          : `Earnings enabled for ${user.name || "teacher"}`
      );
      setSelectedUser((prev) =>
        prev && prev.id === user.id ? { ...prev, earningsDisabled: nextDisabled } : prev
      );
      await queryClient.invalidateQueries({ queryKey: queryKeys.allUsers });
    } catch {
      toast.error("Failed to update earnings visibility");
    }
  };

  const dataset = useMemo(() => {
    const raw =
      activeTab === "students"
        ? students
        : activeTab === "teachers"
          ? teachers
          : blockedUsers;
    const q = search.trim().toLowerCase();
    if (!q) return raw;
    return raw.filter(
      (u) =>
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.skills || "").toLowerCase().includes(q)
    );
  }, [activeTab, students, teachers, blockedUsers, search]);

  const columns = [
    {
      key: "name",
      label: "User",
      render: (val, row) => (
        <div className="flex items-center gap-3">
          <Avatar name={val || row.email} src={row.avatarUrl} role={row.role} seed={row.id || row.email || val} size="sm" tone={row.role === "teacher" ? 0 : 1} />
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => setSelectedUser(row)}
              className="font-semibold text-[#1F1B18] hover:text-[#9A3412] text-left truncate block"
            >
              {val || "Unnamed"}
            </button>
            <div className="text-xs text-[#665E57] truncate">{row.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (val) => (
        <Badge variant={(val || "student").toLowerCase()}>{val || "user"}</Badge>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (val, row) => (
        <div className="flex items-center gap-1.5 flex-wrap">
          <Badge variant={(val || "active").toLowerCase()}>{val || "active"}</Badge>
          {TEACHER_EARNINGS_UI && row.role === "teacher" && row.earningsDisabled && (
            <Badge variant="neutral">Earnings off</Badge>
          )}
        </div>
      ),
    },
    {
      key: "actions",
      label: "",
      className: "text-right",
      cellClassName: "text-right",
      render: (_, row) => (
        <div className="inline-flex items-center gap-2">
          <button type="button" onClick={() => setSelectedUser(row)} className="btn-secondary">
            Profile
          </button>
          <button
            type="button"
            onClick={() => handleToggleBlock(row)}
            className={
              row.status === "blocked"
                ? "px-3 py-1.5 rounded-xl bg-[#EAF4EC] border border-[#BBF7D0] text-[#166534] hover:bg-[#DCFCE7] text-xs font-semibold transition-colors"
                : "px-3 py-1.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEE2E2] text-xs font-semibold transition-colors"
            }
          >
            {row.status === "blocked" ? "Unblock" : "Block"}
          </button>
        </div>
      ),
    },
  ];

  return (
    <Layout
      title="Users"
      subtitle="Manage student and teacher accounts across the platform"
      actions={
        <Link href="/admin/create-teacher" className="btn-primary">
          <UserPlus className="w-4 h-4" aria-hidden="true" />
          Add teacher
        </Link>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
          ) : (
            <>
              <StatCard label="Students" value={students.length} icon={<Users />} color="indigo" />
              <StatCard label="Teachers" value={teachers.length} icon={<BookOpen />} color="brand" />
              <StatCard label="Active accounts" value={totalActive} icon={<CheckCircle2 />} color="emerald" />
              <StatCard label="Blocked accounts" value={blockedUsers.length} icon={<ShieldBan />} color="danger" />
            </>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <FilterTabs
            tabs={[
              { id: "students", label: "Students", count: students.length },
              { id: "teachers", label: "Teachers", count: teachers.length },
              { id: "blocked", label: "Blocked", count: blockedUsers.length },
            ]}
            active={activeTab}
            onChange={setActiveTab}
          />

          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-[#665E57] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="input-field pl-10"
            />
          </div>
        </div>

        <SectionCard padded={false}>
          {loading ? (
            <div className="p-5 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <CardSkeleton key={i} lines={2} />)}
            </div>
          ) : (
            <Table
              columns={columns}
              data={dataset}
              emptyIcon={<Users />}
              emptyText="No users match this filter."
            />
          )}
        </SectionCard>
      </div>

      <Modal
        isOpen={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        title="Account profile"
      >
        {selectedUser && (
          <div className="space-y-5">
            <div className="flex items-center gap-3.5">
              <Avatar name={selectedUser.name || selectedUser.email} src={selectedUser.avatarUrl} role={selectedUser.role} seed={selectedUser.id || selectedUser.email || selectedUser.name} size="lg" tone={selectedUser.role === "teacher" ? 0 : 1} />
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-[#1F1B18] truncate">
                  {selectedUser.name || "Unnamed"}
                </h3>
                <p className="text-sm text-[#665E57] truncate">{selectedUser.email}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <Badge variant={(selectedUser.role || "student").toLowerCase()}>{selectedUser.role}</Badge>
                  <Badge variant={(selectedUser.status || "active").toLowerCase()}>{selectedUser.status || "active"}</Badge>
                </div>
              </div>
            </div>

            <div className="space-y-3 text-sm border-t border-[#EFE9E0] pt-4">
              {selectedUser.phone && (
                <div>
                  <div className="text-xs font-semibold text-[#665E57]">Phone</div>
                  <p className="text-[#1F1B18] mt-0.5">{selectedUser.phone}</p>
                </div>
              )}
              {selectedUser.skills && (
                <div>
                  <div className="text-xs font-semibold text-[#665E57]">Skills / subjects</div>
                  <p className="text-[#1F1B18] mt-0.5">{selectedUser.skills}</p>
                </div>
              )}
              {selectedUser.experience && (
                <div>
                  <div className="text-xs font-semibold text-[#665E57]">Experience</div>
                  <p className="text-[#1F1B18] mt-0.5">{selectedUser.experience}</p>
                </div>
              )}
              {selectedUser.bio && (
                <div>
                  <div className="text-xs font-semibold text-[#665E57]">Bio</div>
                  <p className="text-[#524B45] mt-0.5">{selectedUser.bio}</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              {selectedUser.role === "teacher" && selectedUser.publicProfile !== false && (
                <Link
                  href={`/teachers/${selectedUser.id}`}
                  className="btn-secondary"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  Public profile
                </Link>
              )}
              {selectedUser.role === "teacher" && (
                <>
                  {TEACHER_EARNINGS_UI && (
                    <button
                      type="button"
                      onClick={() => handleToggleEarnings(selectedUser)}
                      className="btn-secondary"
                    >
                      {selectedUser.earningsDisabled ? "Enable earnings" : "Disable earnings"}
                    </button>
                  )}
                  <Link href="/admin/calendar" className="btn-secondary">
                    View schedule
                  </Link>
                </>
              )}
              <button type="button" onClick={() => setSelectedUser(null)} className="btn-ghost">
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
}
