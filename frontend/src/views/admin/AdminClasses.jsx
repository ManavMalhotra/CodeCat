"use client";

import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Video } from "lucide-react";
import toast from "react-hot-toast";
import Layout from "@/components/Layout";
import { Badge, CardSkeleton, FilterTabs, Modal, SectionCard, Table } from "@/components/ui";
import {
  getAllClasses,
  getAllCourses,
  getAllUsers,
  createClass,
  updateClass,
  rescheduleClass,
  cancelClass,
} from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { queryKeys, STALE } from "@/lib/queryClient";
import {
  formatDate,
  formatTime,
  parseTimestamp,
  toDateKey,
  toDatetimeLocalValue,
} from "@/lib/format";

export default function AdminClasses() {
  const { timeZone } = useAuth();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({
    courseId: "",
    teacherId: "",
    title: "",
    startTime: "",
    endTime: "",
    meetingLink: "",
  });
  const [active, setActive] = useState(null);
  const [manageMode, setManageMode] = useState("attendance");
  const [attForm, setAttForm] = useState({ status: "completed", notes: "" });
  const [resForm, setResForm] = useState({ startTime: "", endTime: "", reason: "" });
  const [assignTeacherId, setAssignTeacherId] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [saving, setSaving] = useState(false);

  const todayKey = toDateKey(new Date(), timeZone);

  const classesQ = useQuery({
    queryKey: queryKeys.allClasses,
    queryFn: () => getAllClasses().then((r) => r.data || []),
    staleTime: STALE.LIVE,
  });
  const coursesQ = useQuery({
    queryKey: queryKeys.courses,
    queryFn: () => getAllCourses().then((r) => r.data || []),
    staleTime: STALE.CATALOG,
  });
  const usersQ = useQuery({
    queryKey: queryKeys.allUsers,
    queryFn: () => getAllUsers().then((r) => r.data || []),
  });

  const classes = classesQ.data || [];
  const courses = coursesQ.data || [];
  const teachers = useMemo(
    () => (usersQ.data || []).filter((u) => u.role === "teacher"),
    [usersQ.data]
  );
  const loading = classesQ.isLoading && coursesQ.isLoading && usersQ.isLoading;

  const load = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.allClasses }),
      queryClient.invalidateQueries({ queryKey: queryKeys.adminDashboard }),
    ]);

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

  const tabs = useMemo(
    () => [
      { id: "all", label: "All", count: classes.length },
      { id: "today", label: "Today", count: classes.filter((c) => toDateKey(c.startTime) === todayKey).length },
      { id: "scheduled", label: "Scheduled", count: classes.filter((c) => c.status === "scheduled").length },
      { id: "completed", label: "Completed", count: classes.filter((c) => c.status === "completed").length },
      { id: "absent", label: "Absent", count: classes.filter((c) => c.status === "absent").length },
      { id: "cancelled", label: "Cancelled", count: classes.filter((c) => c.status === "cancelled").length },
    ],
    [classes, todayKey]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return classes
      .filter((c) => {
        if (filter === "today" && toDateKey(c.startTime) !== todayKey) return false;
        if (filter !== "all" && filter !== "today" && c.status !== filter) return false;
        if (!q) return true;
        const tName = teacherMap[c.teacherId]?.name || "";
        const cName = courseMap[c.courseId]?.title || "";
        return (
          (c.title || "").toLowerCase().includes(q) ||
          tName.toLowerCase().includes(q) ||
          cName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (parseTimestamp(b.startTime)?.getTime() ?? 0) - (parseTimestamp(a.startTime)?.getTime() ?? 0));
  }, [classes, filter, search, todayKey, teacherMap, courseMap]);

  const openManage = (cls) => {
    setActive(cls);
    setManageMode("attendance");
    setAttForm({ status: cls.status === "scheduled" ? "completed" : cls.status || "completed", notes: cls.notes || "" });
    setResForm({
      startTime: toDatetimeLocalValue(cls.startTime),
      endTime: toDatetimeLocalValue(cls.endTime),
      reason: "",
    });
    setAssignTeacherId(cls.teacherId || "");
    setCancelReason("");
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!createForm.courseId || !createForm.teacherId || !createForm.title.trim() || !createForm.startTime) {
      toast.error("Fill in course, teacher, title, and start time.");
      return;
    }
    setSaving(true);
    try {
      await createClass({
        courseId: createForm.courseId,
        teacherId: createForm.teacherId,
        title: createForm.title.trim(),
        startTime: new Date(createForm.startTime).toISOString(),
        endTime: createForm.endTime ? new Date(createForm.endTime).toISOString() : undefined,
        meetingLink: createForm.meetingLink.trim() || undefined,
        status: "scheduled",
      });
      toast.success("Class scheduled");
      setShowCreate(false);
      await load();
    } catch (err) {
      toast.error(err.message || "Failed to schedule class");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: "title",
      label: "Class",
      render: (val, row) => (
        <div>
          <div className="font-semibold text-[#1F1B18]">{val || "Live session"}</div>
          <div className="text-xs text-[#665E57]">{courseMap[row.courseId]?.title || row.courseId}</div>
        </div>
      ),
    },
    {
      key: "teacherId",
      label: "Teacher",
      render: (id) => teacherMap[id]?.name || "—",
    },
    {
      key: "startTime",
      label: "Date & time",
      render: (val) => (
        <span className="text-xs text-[#524B45] tabular-nums">
          {val ? `${formatDate(val, undefined, timeZone)} · ${formatTime(val, timeZone, true)}` : "TBD"}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (val) => <Badge variant={val || "scheduled"}>{val || "scheduled"}</Badge>,
    },
    {
      key: "actions",
      label: "",
      className: "text-right",
      cellClassName: "text-right",
      render: (_, row) => (
        <button type="button" onClick={() => openManage(row)} className="btn-secondary">
          Manage
        </button>
      ),
    },
  ];

  return (
    <Layout
      title="Classes"
      subtitle="Full class register, attendance updates, and schedule changes"
      actions={
        <button
          type="button"
          onClick={() => {
            setCreateForm({
              courseId: courses[0]?.id || "",
              teacherId: teachers[0]?.id || teachers[0]?.uid || "",
              title: "",
              startTime: "",
              endTime: "",
              meetingLink: "",
            });
            setShowCreate(true);
          }}
          className="btn-primary"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Schedule class
        </button>
      }
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
        <FilterTabs tabs={tabs} active={filter} onChange={setFilter} />
        <div className="relative w-full lg:w-72">
          <Search
            className="w-4 h-4 text-[#665E57] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search class, course, or teacher..."
            className="input-field pl-10"
          />
        </div>
      </div>

      <SectionCard padded={false}>
        {loading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} lines={2} />)}
          </div>
        ) : (
          <Table
            columns={columns}
            data={filtered}
            emptyIcon={<Video />}
            emptyText="No classes match this filter."
          />
        )}
      </SectionCard>

      {/* Schedule Modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Schedule class">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label htmlFor="ac-course" className="block text-sm font-medium text-[#1F1B18] mb-1.5">Course</label>
            <select id="ac-course" value={createForm.courseId} onChange={(e) => setCreateForm((p) => ({ ...p, courseId: e.target.value }))} className="input-field" required>
              <option value="">Select course</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="ac-teacher" className="block text-sm font-medium text-[#1F1B18] mb-1.5">Teacher</label>
            <select id="ac-teacher" value={createForm.teacherId} onChange={(e) => setCreateForm((p) => ({ ...p, teacherId: e.target.value }))} className="input-field" required>
              <option value="">Select teacher</option>
              {teachers.map((t) => <option key={t.id || t.uid} value={t.id || t.uid}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="ac-title" className="block text-sm font-medium text-[#1F1B18] mb-1.5">Topic</label>
            <input id="ac-title" type="text" value={createForm.title} onChange={(e) => setCreateForm((p) => ({ ...p, title: e.target.value }))} className="input-field" required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="ac-start" className="block text-sm font-medium text-[#1F1B18] mb-1.5">Start time</label>
              <input id="ac-start" type="datetime-local" value={createForm.startTime} onChange={(e) => setCreateForm((p) => ({ ...p, startTime: e.target.value }))} className="input-field" required />
            </div>
            <div>
              <label htmlFor="ac-end" className="block text-sm font-medium text-[#1F1B18] mb-1.5">End time (optional)</label>
              <input id="ac-end" type="datetime-local" value={createForm.endTime} onChange={(e) => setCreateForm((p) => ({ ...p, endTime: e.target.value }))} className="input-field" />
            </div>
          </div>
          <div>
            <label htmlFor="ac-link" className="block text-sm font-medium text-[#1F1B18] mb-1.5">Meeting link (optional)</label>
            <input id="ac-link" type="url" value={createForm.meetingLink} onChange={(e) => setCreateForm((p) => ({ ...p, meetingLink: e.target.value }))} placeholder="https://meet.google.com/..." className="input-field" />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? "Saving..." : "Schedule class"}</button>
          </div>
        </form>
      </Modal>

      {/* Manage Class Modal */}
      <Modal
        isOpen={Boolean(active)}
        onClose={() => setActive(null)}
        title={active?.title || "Manage class"}
        subtitle={active ? `${formatDate(active.startTime)} · ${formatTime(active.startTime)}` : ""}
      >
        {active && (
          <div className="space-y-4">
            <FilterTabs
              tabs={[
                { id: "attendance", label: "Attendance" },
                { id: "teacher", label: "Teacher" },
                { id: "reschedule", label: "Reschedule" },
                { id: "cancel", label: "Cancel" },
              ]}
              active={manageMode}
              onChange={setManageMode}
            />

            {manageMode === "teacher" && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!assignTeacherId) return toast.error("Select a teacher to assign.");
                  setSaving(true);
                  try {
                    await updateClass(active.id, { teacherId: assignTeacherId });
                    toast.success("Teacher assigned");
                    setActive(null);
                    await load();
                  } catch (err) {
                    toast.error(err.message || "Failed to assign teacher");
                  } finally {
                    setSaving(false);
                  }
                }}
                className="space-y-4"
              >
                <div>
                  <label htmlFor="am-teacher" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                    Assigned teacher
                  </label>
                  <select
                    id="am-teacher"
                    value={assignTeacherId}
                    onChange={(e) => setAssignTeacherId(e.target.value)}
                    className="input-field"
                    required
                  >
                    <option value="">Select teacher</option>
                    {teachers.map((t) => (
                      <option key={t.id || t.uid} value={t.id || t.uid}>
                        {t.name || t.email}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setActive(null)} className="btn-ghost">Close</button>
                  <button type="submit" disabled={saving} className="btn-primary">
                    {saving ? "Saving..." : "Assign teacher"}
                  </button>
                </div>
              </form>
            )}

            {manageMode === "attendance" && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSaving(true);
                  try {
                    await updateClass(active.id, { status: attForm.status, notes: attForm.notes.trim() });
                    toast.success("Class updated");
                    setActive(null);
                    await load();
                  } catch (err) {
                    toast.error(err.message || "Update failed");
                  } finally {
                    setSaving(false);
                  }
                }}
                className="space-y-4"
              >
                <div>
                  <label htmlFor="am-status" className="block text-sm font-medium text-[#1F1B18] mb-1.5">Status</label>
                  <select id="am-status" value={attForm.status} onChange={(e) => setAttForm((p) => ({ ...p, status: e.target.value }))} className="input-field">
                    <option value="completed">Completed</option>
                    <option value="absent">Absent</option>
                    <option value="excused">Excused</option>
                    <option value="scheduled">Scheduled</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="am-notes" className="block text-sm font-medium text-[#1F1B18] mb-1.5">Notes</label>
                  <textarea id="am-notes" rows={3} value={attForm.notes} onChange={(e) => setAttForm((p) => ({ ...p, notes: e.target.value }))} className="input-field resize-none" />
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setActive(null)} className="btn-ghost">Close</button>
                  <button type="submit" disabled={saving} className="btn-primary">{saving ? "Saving..." : "Save"}</button>
                </div>
              </form>
            )}

            {manageMode === "reschedule" && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!resForm.startTime) return toast.error("Choose a new start time.");
                  setSaving(true);
                  try {
                    await rescheduleClass(active.id, {
                      startTime: new Date(resForm.startTime).toISOString(),
                      endTime: resForm.endTime ? new Date(resForm.endTime).toISOString() : undefined,
                      reason: resForm.reason.trim() || undefined,
                    });
                    toast.success("Class rescheduled");
                    setActive(null);
                    await load();
                  } catch (err) {
                    toast.error(err.message || "Reschedule failed");
                  } finally {
                    setSaving(false);
                  }
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="ar-start" className="block text-sm font-medium text-[#1F1B18] mb-1.5">New start</label>
                    <input id="ar-start" type="datetime-local" value={resForm.startTime} onChange={(e) => setResForm((p) => ({ ...p, startTime: e.target.value }))} className="input-field" required />
                  </div>
                  <div>
                    <label htmlFor="ar-end" className="block text-sm font-medium text-[#1F1B18] mb-1.5">New end</label>
                    <input id="ar-end" type="datetime-local" value={resForm.endTime} onChange={(e) => setResForm((p) => ({ ...p, endTime: e.target.value }))} className="input-field" />
                  </div>
                </div>
                <div>
                  <label htmlFor="ar-reason" className="block text-sm font-medium text-[#1F1B18] mb-1.5">Reason</label>
                  <textarea id="ar-reason" rows={2} value={resForm.reason} onChange={(e) => setResForm((p) => ({ ...p, reason: e.target.value }))} className="input-field resize-none" required />
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setActive(null)} className="btn-ghost">Close</button>
                  <button type="submit" disabled={saving} className="btn-primary">{saving ? "Saving..." : "Reschedule"}</button>
                </div>
              </form>
            )}

            {manageMode === "cancel" && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSaving(true);
                  try {
                    await cancelClass(active.id, cancelReason.trim());
                    toast.success("Class cancelled");
                    setActive(null);
                    await load();
                  } catch (err) {
                    toast.error(err.message || "Cancel failed");
                  } finally {
                    setSaving(false);
                  }
                }}
                className="space-y-4"
              >
                <p className="text-sm text-[#524B45]">
                  Cancel this session and record a reason. History remains visible in the register.
                </p>
                <textarea
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Cancellation reason..."
                  className="input-field resize-none"
                  required
                />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setActive(null)} className="btn-ghost">Keep</button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold disabled:opacity-60"
                  >
                    {saving ? "Cancelling..." : "Confirm cancel"}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </Modal>
    </Layout>
  );
}
