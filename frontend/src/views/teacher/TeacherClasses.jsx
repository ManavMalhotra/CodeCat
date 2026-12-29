"use client";

import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  Clock,
  ExternalLink,
  Plus,
  User,
  BookOpen,
  Video,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";
import Layout from "@/components/Layout";
import MiniCalendar from "@/components/dashboard/MiniCalendar";
import { Badge, CardSkeleton, EmptyState, FilterTabs, Modal } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import {
  getTeacherClasses,
  getAllCourses,
  getUserById,
  createClass,
  updateClass,
  rescheduleClass,
  cancelClass,
} from "@/services/api";
import { queryKeys, STALE } from "@/lib/queryClient";
import {
  formatDate,
  formatTimeRange,
  parseTimestamp,
  toDateKey,
  toDatetimeLocalValue,
} from "@/lib/format";

export default function TeacherClasses() {
  const { profile, timeZone } = useAuth();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date(), timeZone));

  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({
    courseId: "",
    title: "",
    startTime: "",
    endTime: "",
    meetingLink: "",
  });

  const [activeClass, setActiveClass] = useState(null);
  const [modalMode, setModalMode] = useState(null); // "reschedule" | "cancel" | "attendance"
  const [rescheduleForm, setRescheduleForm] = useState({ startTime: "", endTime: "", reason: "" });
  const [attendanceForm, setAttendanceForm] = useState({ status: "completed", notes: "" });
  const [cancelReason, setCancelReason] = useState("");
  const [saving, setSaving] = useState(false);

  const classesQ = useQuery({
    queryKey: queryKeys.teacherClasses(profile?.id),
    enabled: Boolean(profile?.id),
    queryFn: () => getTeacherClasses().then((r) => r.data || []),
    staleTime: STALE.LIVE,
  });
  const coursesQ = useQuery({
    queryKey: queryKeys.courses,
    enabled: Boolean(profile?.id),
    queryFn: () => getAllCourses().then((r) => r.data || []),
    staleTime: STALE.CATALOG,
  });

  const classes = classesQ.data || [];
  const courses = useMemo(
    () =>
      (coursesQ.data || []).filter(
        (c) => !profile?.id || c.teacherId === profile.id || (c.teacherIds || []).includes(profile.id)
      ),
    [coursesQ.data, profile?.id]
  );

  const studentIdsKey = useMemo(
    () => [...new Set(classes.map((c) => c.studentId).filter(Boolean))].sort().join(","),
    [classes]
  );
  const usersQ = useQuery({
    queryKey: ["teacher-dashboard-users", studentIdsKey],
    enabled: Boolean(studentIdsKey),
    queryFn: async () => {
      const ids = studentIdsKey.split(",").filter(Boolean);
      const res = await Promise.allSettled(
        ids.map((id) =>
          queryClient
            .fetchQuery({
              queryKey: queryKeys.user(id),
              queryFn: () => getUserById(id).then((r) => r.data),
              staleTime: STALE.CATALOG,
            })
            .then((u) => [id, u])
        )
      );
      const map = {};
      res.forEach((r) => {
        if (r.status === "fulfilled" && r.value[1]) map[r.value[0]] = r.value[1];
      });
      return map;
    },
  });

  const userMap = usersQ.data || {};
  const loading = classesQ.isLoading;

  const loadData = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.teacherClasses(profile?.id) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.teacherEarnings(profile?.id) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.monthlyEarnings(profile?.id) }),
    ]);

  const courseMap = useMemo(() => {
    const m = {};
    courses.forEach((c) => {
      m[c.id] = c;
    });
    return m;
  }, [courses]);

  const tabs = useMemo(
    () => [
      { id: "all", label: "All", count: classes.length },
      { id: "scheduled", label: "Scheduled", count: classes.filter((c) => c.status === "scheduled").length },
      { id: "completed", label: "Completed", count: classes.filter((c) => c.status === "completed").length },
      { id: "absent", label: "Absent", count: classes.filter((c) => c.status === "absent").length },
      { id: "excused", label: "Excused", count: classes.filter((c) => c.status === "excused").length },
      { id: "cancelled", label: "Cancelled", count: classes.filter((c) => c.status === "cancelled").length },
    ],
    [classes]
  );

  const filtered = useMemo(() => {
    const base = filter === "all" ? classes : classes.filter((c) => c.status === filter);
    return [...base].sort(
      (a, b) => (parseTimestamp(b.startTime)?.getTime() ?? 0) - (parseTimestamp(a.startTime)?.getTime() ?? 0)
    );
  }, [classes, filter]);

  const calendarEvents = useMemo(
    () =>
      classes
        .filter((c) => c.status !== "cancelled" && c.startTime)
        .map((c) => ({
          id: c.id,
          title: c.title || courseMap[c.courseId]?.title || "Class",
          startTime: c.startTime,
          meta: userMap[c.studentId]?.name || "",
        })),
    [classes, courseMap, userMap]
  );

  const closeActionModal = () => {
    setActiveClass(null);
    setModalMode(null);
    setRescheduleForm({ startTime: "", endTime: "", reason: "" });
    setCancelReason("");
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!createForm.courseId || !createForm.title.trim() || !createForm.startTime) {
      toast.error("Please select a course, title, and start time.");
      return;
    }
    setSaving(true);
    try {
      await createClass({
        courseId: createForm.courseId,
        teacherId: profile?.id,
        title: createForm.title.trim(),
        startTime: new Date(createForm.startTime).toISOString(),
        endTime: createForm.endTime ? new Date(createForm.endTime).toISOString() : undefined,
        meetingLink: createForm.meetingLink.trim() || undefined,
        status: "scheduled",
      });
      toast.success("Class scheduled");
      setShowCreate(false);
      setCreateForm({ courseId: "", title: "", startTime: "", endTime: "", meetingLink: "" });
      await loadData();
    } catch (err) {
      toast.error(err.message || "Failed to schedule class");
    } finally {
      setSaving(false);
    }
  };

  const handleReschedule = async (e) => {
    e.preventDefault();
    if (!activeClass || !rescheduleForm.startTime) {
      toast.error("Select a new start date and time.");
      return;
    }
    setSaving(true);
    try {
      await rescheduleClass(activeClass.id, {
        startTime: new Date(rescheduleForm.startTime).toISOString(),
        endTime: rescheduleForm.endTime ? new Date(rescheduleForm.endTime).toISOString() : undefined,
        reason: rescheduleForm.reason.trim() || undefined,
      });
      toast.success("Class rescheduled");
      closeActionModal();
      await loadData();
    } catch (err) {
      toast.error(err.message || "Failed to reschedule class");
    } finally {
      setSaving(false);
    }
  };

  const handleAttendance = async (e) => {
    e.preventDefault();
    if (!activeClass) return;
    setSaving(true);
    try {
      await updateClass(activeClass.id, {
        status: attendanceForm.status,
        notes: attendanceForm.notes.trim(),
      });
      toast.success("Attendance & notes saved");
      closeActionModal();
      await loadData();
    } catch (err) {
      toast.error(err.message || "Failed to update class");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (e) => {
    e.preventDefault();
    if (!activeClass) return;
    setSaving(true);
    try {
      await cancelClass(activeClass.id, cancelReason.trim());
      toast.success("Class cancelled");
      closeActionModal();
      await loadData();
    } catch (err) {
      toast.error(err.message || "Failed to cancel class");
    } finally {
      setSaving(false);
    }
  };

  const rightRail = (
    <MiniCalendar
      title="Schedule calendar"
      events={calendarEvents}
      selectedDate={selectedDate}
      onSelectDate={setSelectedDate}
      timeZone={timeZone}
    />
  );

  return (
    <Layout
      title="Classes"
      subtitle="Schedule sessions, mark attendance, and save teaching notes"
      rightRail={rightRail}
      actions={
        <button
          type="button"
          onClick={() => {
            setCreateForm((p) => ({ ...p, courseId: courses[0]?.id || "" }));
            setShowCreate(true);
          }}
          className="btn-primary"
          disabled={courses.length === 0}
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Schedule class
        </button>
      }
    >
      <div className="mb-5">
        <FilterTabs tabs={tabs} active={filter} onChange={setFilter} />
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} lines={2} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            icon={<CalendarDays />}
            title="No classes found"
            description={
              filter === "all"
                ? "Schedule a class for one of your courses to get started."
                : `No ${filter} classes right now.`
            }
          />
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((cls) => {
            const start = parseTimestamp(cls.startTime);
            const end = parseTimestamp(cls.endTime);
            const courseTitle = courseMap[cls.courseId]?.title;
            const studentName = userMap[cls.studentId]?.name;

            return (
              <article key={cls.id} className="surface-card p-5 flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-[#FAF7F2] border border-[#E6DFD5] flex flex-col items-center justify-center shrink-0 tabular-nums">
                    <span className="text-[11px] font-semibold uppercase text-[#9A3412] leading-none">
                      {start ? formatDate(start, { month: "short" }, timeZone) : "TBD"}
                    </span>
                    <span className="text-xl font-semibold text-[#1F1B18] leading-tight">
                      {start ? formatDate(start, { day: "numeric" }, timeZone) : "--"}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-[15.5px] font-semibold text-[#1F1B18] truncate">
                        {cls.title || "Class session"}
                      </h2>
                      <Badge variant={cls.status || "scheduled"}>{cls.status || "scheduled"}</Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#665E57] mt-1.5 tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {start ? `${formatDate(start, undefined, timeZone)} · ${formatTimeRange(start, end, timeZone, true)}` : "Time TBD"}
                      </span>
                      {courseTitle && (
                        <span className="inline-flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                          {courseTitle}
                        </span>
                      )}
                      {studentName && (
                        <span className="inline-flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5" aria-hidden="true" />
                          {studentName}
                        </span>
                      )}
                    </div>
                    {cls.notes && (
                      <p className="text-xs text-[#524B45] mt-2 line-clamp-2">{cls.notes}</p>
                    )}
                    {cls.reason && (
                      <p className="text-xs text-[#665E57] mt-1">Note: {cls.reason}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#F0EBE2]">
                  {cls.status === "scheduled" && cls.meetingLink && (
                    <a
                      href={cls.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-primary"
                    >
                      <Video className="w-4 h-4" aria-hidden="true" />
                      Join class
                      <ExternalLink className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveClass(cls);
                      setAttendanceForm({
                        status: cls.status === "scheduled" ? "completed" : cls.status || "completed",
                        notes: cls.notes || "",
                      });
                      setModalMode("attendance");
                    }}
                    className="btn-secondary"
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Attendance & notes
                  </button>
                  {cls.status === "scheduled" && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveClass(cls);
                          setRescheduleForm({
                            startTime: toDatetimeLocalValue(cls.startTime),
                            endTime: toDatetimeLocalValue(cls.endTime),
                            reason: "",
                          });
                          setModalMode("reschedule");
                        }}
                        className="btn-ghost text-[#524B45]"
                      >
                        Reschedule
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveClass(cls);
                          setCancelReason("");
                          setModalMode("cancel");
                        }}
                        className="btn-ghost text-[#B91C1C] hover:bg-[#FEF2F2] hover:text-[#991B1B]"
                      >
                        Cancel class
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create Class Modal */}
      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="Schedule a class"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label htmlFor="cls-course" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Course
            </label>
            <select
              id="cls-course"
              value={createForm.courseId}
              onChange={(e) => setCreateForm((p) => ({ ...p, courseId: e.target.value }))}
              className="input-field"
              required
            >
              <option value="">Select a course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="cls-title" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Lesson topic
            </label>
            <input
              id="cls-title"
              type="text"
              value={createForm.title}
              onChange={(e) => setCreateForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g., Loops in Python"
              className="input-field"
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="cls-start" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Start time
              </label>
              <input
                id="cls-start"
                type="datetime-local"
                value={createForm.startTime}
                onChange={(e) => setCreateForm((p) => ({ ...p, startTime: e.target.value }))}
                className="input-field"
                required
              />
            </div>
            <div>
              <label htmlFor="cls-end" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                End time (optional)
              </label>
              <input
                id="cls-end"
                type="datetime-local"
                value={createForm.endTime}
                onChange={(e) => setCreateForm((p) => ({ ...p, endTime: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label htmlFor="cls-link" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Meeting link (optional)
            </label>
            <input
              id="cls-link"
              type="url"
              value={createForm.meetingLink}
              onChange={(e) => setCreateForm((p) => ({ ...p, meetingLink: e.target.value }))}
              placeholder="https://meet.google.com/..."
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Scheduling..." : "Save class"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Attendance & Notes Modal */}
      <Modal
        isOpen={modalMode === "attendance" && Boolean(activeClass)}
        onClose={closeActionModal}
        title="Attendance & lesson notes"
        subtitle={activeClass?.title}
      >
        <form onSubmit={handleAttendance} className="space-y-4">
          <div>
            <label htmlFor="att-status" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Class status
            </label>
            <select
              id="att-status"
              value={attendanceForm.status}
              onChange={(e) => setAttendanceForm((p) => ({ ...p, status: e.target.value }))}
              className="input-field"
            >
              <option value="completed">Completed (Present)</option>
              <option value="absent">Absent</option>
              <option value="excused">Excused</option>
              <option value="scheduled">Scheduled</option>
            </select>
          </div>
          <div>
            <label htmlFor="att-notes" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Teaching notes / lesson plan
            </label>
            <textarea
              id="att-notes"
              rows={4}
              value={attendanceForm.notes}
              onChange={(e) => setAttendanceForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Key concepts covered, homework follow-up, or next lesson plan..."
              className="input-field resize-none"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={closeActionModal} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        isOpen={modalMode === "reschedule" && Boolean(activeClass)}
        onClose={closeActionModal}
        title="Reschedule class"
        subtitle={activeClass?.title}
      >
        <form onSubmit={handleReschedule} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="res-start" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                New start time
              </label>
              <input
                id="res-start"
                type="datetime-local"
                value={rescheduleForm.startTime}
                onChange={(e) => setRescheduleForm((p) => ({ ...p, startTime: e.target.value }))}
                className="input-field"
                required
              />
            </div>
            <div>
              <label htmlFor="res-end" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                New end time (optional)
              </label>
              <input
                id="res-end"
                type="datetime-local"
                value={rescheduleForm.endTime}
                onChange={(e) => setRescheduleForm((p) => ({ ...p, endTime: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label htmlFor="res-reason" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Reason (optional)
            </label>
            <textarea
              id="res-reason"
              rows={3}
              value={rescheduleForm.reason}
              onChange={(e) => setRescheduleForm((p) => ({ ...p, reason: e.target.value }))}
              placeholder="Briefly explain the schedule change..."
              className="input-field resize-none"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={closeActionModal} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving..." : "Confirm reschedule"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Cancel Modal */}
      <Modal
        isOpen={modalMode === "cancel" && Boolean(activeClass)}
        onClose={closeActionModal}
        title="Cancel class"
        subtitle={activeClass?.title}
      >
        <form onSubmit={handleCancel} className="space-y-4">
          <p className="text-sm text-[#524B45]">
            This marks the session as cancelled while keeping its history intact.
          </p>
          <div>
            <label htmlFor="cancel-reason" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Cancellation reason
            </label>
            <textarea
              id="cancel-reason"
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Reason for cancelling..."
              className="input-field resize-none"
              required
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={closeActionModal} className="btn-ghost">Keep class</button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {saving ? "Cancelling..." : "Cancel class"}
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
