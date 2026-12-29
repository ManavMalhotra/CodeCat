"use client";

import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarClock, Plus } from "lucide-react";
import toast from "react-hot-toast";
import Layout from "@/components/Layout";
import AvailabilityGrid from "@/components/dashboard/AvailabilityGrid";
import { Badge, CardSkeleton, Modal, SectionCard, Table } from "@/components/ui";
import {
  getAllUsers,
  getAllAvailability,
  getAllClasses,
  getAllCourses,
  addAvailabilitySlot,
  deleteAvailabilitySlot,
  createClass,
  updateClass,
  cancelClass,
} from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { queryKeys, STALE } from "@/lib/queryClient";
import { formatDate, formatHour, formatTimeRange, toDateKey } from "@/lib/format";

const HOURS = Array.from({ length: 15 }, (_, i) => i + 7);
const RANGES = [
  { start: 7, label: "7:00 AM – 1:00 PM" },
  { start: 12, label: "12:00 PM – 6:00 PM" },
  { start: 15, label: "3:00 PM – 9:00 PM" },
  { start: 16, label: "4:00 PM – 10:00 PM" },
];

const padHour = (h) => `${String(h).padStart(2, "0")}:00`;

export default function AdminCalendar() {
  const { timeZone } = useAuth();
  const queryClient = useQueryClient();
  const todayKey = toDateKey(new Date(), timeZone);
  const [dateKey, setDateKey] = useState(todayKey);
  const [startHour, setStartHour] = useState(15);

  const [slotInfo, setSlotInfo] = useState(null);
  const [classInfo, setClassInfo] = useState(null);
  const [classTeacherId, setClassTeacherId] = useState("");
  const [showBulk, setShowBulk] = useState(false);
  const [showBook, setShowBook] = useState(false);
  const [saving, setSaving] = useState(false);

  const [bulkForm, setBulkForm] = useState({
    teacherId: "",
    startDate: todayKey,
    mode: "1",
    fromHour: "16",
    toHour: "20",
    action: "available",
  });

  const [bookForm, setBookForm] = useState({
    courseId: "",
    teacherId: "",
    title: "",
    date: todayKey,
    hour: "17",
    meetingLink: "",
  });

  const usersQ = useQuery({
    queryKey: queryKeys.allUsers,
    queryFn: () => getAllUsers().then((r) => r.data || []),
  });
  const availQ = useQuery({
    queryKey: queryKeys.allAvailability,
    queryFn: () => getAllAvailability().then((r) => r.data || []),
  });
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

  const teachers = useMemo(
    () => (usersQ.data || []).filter((u) => u.role === "teacher" && u.status !== "blocked"),
    [usersQ.data]
  );
  const availability = availQ.data || [];
  const classes = classesQ.data || [];
  const courses = coursesQ.data || [];
  const loading = usersQ.isLoading && availQ.isLoading && classesQ.isLoading;

  const load = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.allAvailability }),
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

  const dayClasses = useMemo(
    () =>
      classes
        .filter((c) => toDateKey(c.startTime) === dateKey)
        .sort((a, b) => new Date(a.startTime || 0) - new Date(b.startTime || 0)),
    [classes, dateKey]
  );

  const handleToggleSlot = async () => {
    if (!slotInfo) return;
    setSaving(true);
    try {
      const tId = slotInfo.teacher.id || slotInfo.teacher.uid;
      if (slotInfo.available && slotInfo.slot?.id) {
        await deleteAvailabilitySlot(slotInfo.slot.id);
        toast.success("Slot marked unavailable");
      } else {
        await addAvailabilitySlot({
          teacherId: tId,
          date: slotInfo.dateKey,
          startTime: padHour(slotInfo.hour),
          endTime: padHour(slotInfo.hour + 1),
          status: "available",
        });
        toast.success("Slot marked free");
      }
      setSlotInfo(null);
      await load();
    } catch (err) {
      toast.error(err.message || "Failed to update slot");
    } finally {
      setSaving(false);
    }
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    const fromH = Number(bulkForm.fromHour);
    const toH = Number(bulkForm.toHour);
    if (!bulkForm.teacherId || !bulkForm.startDate || fromH >= toH) {
      toast.error("Select a teacher, date, and valid time range.");
      return;
    }
    setSaving(true);
    try {
      const base = new Date(`${bulkForm.startDate}T12:00:00`);
      const span = bulkForm.mode === "1" ? 1 : 7;
      const tasks = [];
      for (let i = 0; i < span; i += 1) {
        const d = new Date(base);
        d.setDate(base.getDate() + i);
        if (bulkForm.mode === "5" && (d.getDay() === 0 || d.getDay() === 6)) continue;
        const dk = toDateKey(d);
        for (let h = fromH; h < toH; h += 1) {
          const st = padHour(h);
          const existing = availability.find(
            (s) => s.teacherId === bulkForm.teacherId && s.date === dk && s.startTime === st
          );
          if (bulkForm.action === "available" && !existing) {
            tasks.push(
              addAvailabilitySlot({
                teacherId: bulkForm.teacherId,
                date: dk,
                startTime: st,
                endTime: padHour(h + 1),
                status: "available",
              })
            );
          } else if (bulkForm.action === "unavailable" && existing && existing.status !== "booked") {
            tasks.push(deleteAvailabilitySlot(existing.id));
          }
        }
      }
      if (tasks.length === 0) {
        toast("No slot changes needed for the selected range.");
      } else {
        await Promise.all(tasks);
        toast.success(`Updated ${tasks.length} ${tasks.length === 1 ? "slot" : "slots"}`);
      }
      setShowBulk(false);
      await load();
    } catch (err) {
      toast.error(err.message || "Bulk update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    if (!bookForm.courseId || !bookForm.teacherId || !bookForm.title.trim()) {
      toast.error("Please select course, teacher, and topic.");
      return;
    }
    const h = Number(bookForm.hour);
    const conflict = classes.some(
      (c) =>
        c.status !== "cancelled" &&
        c.teacherId === bookForm.teacherId &&
        toDateKey(c.startTime) === bookForm.date &&
        new Date(c.startTime).getHours() === h
    );
    if (conflict) {
      toast.error("That teacher already has a class at this hour.");
      return;
    }
    setSaving(true);
    try {
      const start = new Date(`${bookForm.date}T${padHour(h)}:00`);
      const end = new Date(start.getTime() + 60 * 60 * 1000);
      await createClass({
        courseId: bookForm.courseId,
        teacherId: bookForm.teacherId,
        title: bookForm.title.trim(),
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        meetingLink: bookForm.meetingLink.trim() || undefined,
        status: "scheduled",
      });
      toast.success("Class scheduled");
      setShowBook(false);
      setDateKey(bookForm.date);
      await load();
    } catch (err) {
      toast.error(err.message || "Failed to schedule class");
    } finally {
      setSaving(false);
    }
  };

  const classColumns = [
    {
      key: "startTime",
      label: "Time",
      render: (val, row) => (
        <span className="text-xs font-semibold text-[#1F1B18] tabular-nums">
          {formatTimeRange(val, row.endTime, timeZone, true)}
        </span>
      ),
    },
    {
      key: "title",
      label: "Class",
      render: (val, row) => (
        <div>
          <div className="font-medium text-[#1F1B18]">{val || "Class session"}</div>
          <div className="text-xs text-[#665E57]">{courseMap[row.courseId]?.title || ""}</div>
        </div>
      ),
    },
    {
      key: "teacherId",
      label: "Teacher",
      render: (id) => teacherMap[id]?.name || "—",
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
        <button
          type="button"
          onClick={() => {
            setClassInfo(row);
            setClassTeacherId(row.teacherId || "");
          }}
          className="btn-secondary"
        >
          Manage
        </button>
      ),
    },
  ];

  return (
    <Layout
      title="Calendar & hours"
      subtitle="Compare teacher hours, publish or block slots, and schedule live classes"
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setBulkForm((p) => ({
                ...p,
                teacherId: teachers[0]?.id || teachers[0]?.uid || "",
                startDate: dateKey,
              }));
              setShowBulk(true);
            }}
            className="btn-secondary"
          >
            <CalendarClock className="w-4 h-4" aria-hidden="true" />
            Set hours
          </button>
          <button
            type="button"
            onClick={() => {
              setBookForm((p) => ({
                ...p,
                courseId: courses[0]?.id || "",
                teacherId: teachers[0]?.id || teachers[0]?.uid || "",
                date: dateKey,
              }));
              setShowBook(true);
            }}
            className="btn-primary"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Schedule class
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        <SectionCard
          title={`Teacher availability · ${formatDate(dateKey)}`}
          action={
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                aria-label="Select date"
                value={dateKey}
                onChange={(e) => e.target.value && setDateKey(e.target.value)}
                className="input-field py-1.5 text-xs w-auto"
              />
              <button type="button" onClick={() => setDateKey(todayKey)} className="btn-secondary py-1.5 text-xs">
                Today
              </button>
              <select
                aria-label="Time window"
                value={startHour}
                onChange={(e) => setStartHour(Number(e.target.value))}
                className="input-field py-1.5 text-xs w-auto"
              >
                {RANGES.map((r) => (
                  <option key={r.start} value={r.start}>{r.label}</option>
                ))}
              </select>
            </div>
          }
        >
          {loading ? (
            <div className="space-y-2.5">
              <CardSkeleton lines={2} />
              <CardSkeleton lines={2} />
            </div>
          ) : (
            <AvailabilityGrid
              teachers={teachers}
              availability={availability}
              classes={classes}
              courseMap={courseMap}
              dateKey={dateKey}
              startHour={startHour}
              hourCount={6}
              onSlotClick={(info) => setSlotInfo(info)}
              onClassClick={(cls) => {
                setClassInfo(cls);
                setClassTeacherId(cls.teacherId || "");
              }}
            />
          )}
        </SectionCard>

        <SectionCard title={`Classes on ${formatDate(dateKey)}`} padded={false}>
          <Table
            columns={classColumns}
            data={dayClasses}
            emptyText="No classes scheduled on this date."
          />
        </SectionCard>
      </div>

      {/* Slot Modal */}
      <Modal
        isOpen={Boolean(slotInfo)}
        onClose={() => setSlotInfo(null)}
        title="Teacher availability slot"
        subtitle={slotInfo ? `${slotInfo.teacher.name} · ${formatDate(slotInfo.dateKey)} · ${formatHour(slotInfo.hour)} – ${formatHour(slotInfo.hour + 1)}` : ""}
      >
        {slotInfo && (
          <div className="space-y-4">
            <Badge variant={slotInfo.available ? "available" : "neutral"}>
              {slotInfo.available ? "Available" : "Unavailable"}
            </Badge>
            <p className="text-sm text-[#524B45]">
              {slotInfo.available
                ? "This hour is open for booking. You can schedule a class or mark it unavailable."
                : "This hour is currently closed. Mark it available to allow scheduling."}
            </p>
            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              <button type="button" onClick={handleToggleSlot} disabled={saving} className="btn-secondary">
                {slotInfo.available ? "Mark unavailable" : "Mark free"}
              </button>
              {slotInfo.available && (
                <button
                  type="button"
                  onClick={() => {
                    setBookForm({
                      courseId: courses[0]?.id || "",
                      teacherId: slotInfo.teacher.id || slotInfo.teacher.uid,
                      title: "",
                      date: slotInfo.dateKey,
                      hour: String(slotInfo.hour),
                      meetingLink: "",
                    });
                    setSlotInfo(null);
                    setShowBook(true);
                  }}
                  className="btn-primary"
                >
                  Schedule class
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Quick Class Modal */}
      <Modal
        isOpen={Boolean(classInfo)}
        onClose={() => setClassInfo(null)}
        title={classInfo?.title || "Class details"}
        subtitle={classInfo ? `${formatDate(classInfo.startTime)} · ${formatTimeRange(classInfo.startTime, classInfo.endTime)}` : ""}
      >
        {classInfo && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge variant={classInfo.status || "scheduled"}>{classInfo.status || "scheduled"}</Badge>
              <span className="text-xs text-[#665E57]">
                {teacherMap[classInfo.teacherId]?.name || "Unassigned"}
              </span>
            </div>
            <div className="space-y-2 pt-2 border-t border-[#EFE9E0]">
              <label htmlFor="cal-assign-teacher" className="block text-xs font-semibold uppercase tracking-wide text-[#665E57]">
                Reassign teacher
              </label>
              <div className="flex items-center gap-2">
                <select
                  id="cal-assign-teacher"
                  value={classTeacherId}
                  onChange={(e) => setClassTeacherId(e.target.value)}
                  className="input-field flex-1"
                >
                  <option value="">Select teacher</option>
                  {teachers.map((t) => (
                    <option key={t.id || t.uid} value={t.id || t.uid}>
                      {t.name || t.email}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={saving || !classTeacherId || classTeacherId === classInfo.teacherId}
                  onClick={async () => {
                    setSaving(true);
                    try {
                      await updateClass(classInfo.id, { teacherId: classTeacherId });
                      toast.success("Teacher reassigned");
                      setClassInfo(null);
                      await load();
                    } catch (err) {
                      toast.error(err.message || "Failed to reassign teacher");
                    } finally {
                      setSaving(false);
                    }
                  }}
                  className="btn-secondary shrink-0"
                >
                  Save
                </button>
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              {classInfo.status === "scheduled" && (
                <>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await updateClass(classInfo.id, { status: "completed" });
                        toast.success("Marked completed");
                        setClassInfo(null);
                        await load();
                      } catch (err) {
                        toast.error(err.message || "Update failed");
                      }
                    }}
                    className="btn-primary"
                  >
                    Mark completed
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await updateClass(classInfo.id, { status: "absent" });
                        toast.success("Marked absent");
                        setClassInfo(null);
                        await load();
                      } catch (err) {
                        toast.error(err.message || "Update failed");
                      }
                    }}
                    className="btn-secondary"
                  >
                    Mark absent
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await cancelClass(classInfo.id, "Cancelled by admin");
                        toast.success("Class cancelled");
                        setClassInfo(null);
                        await load();
                      } catch (err) {
                        toast.error(err.message || "Cancel failed");
                      }
                    }}
                    className="btn-ghost text-[#B91C1C] hover:bg-[#FEF2F2]"
                  >
                    Cancel class
                  </button>
                </>
              )}
              <button type="button" onClick={() => setClassInfo(null)} className="btn-ghost">
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Bulk Hours Modal */}
      <Modal isOpen={showBulk} onClose={() => setShowBulk(false)} title="Set teacher hours">
        <form onSubmit={handleBulkSubmit} className="space-y-4">
          <div>
            <label htmlFor="ab-teacher" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Teacher
            </label>
            <select
              id="ab-teacher"
              value={bulkForm.teacherId}
              onChange={(e) => setBulkForm((p) => ({ ...p, teacherId: e.target.value }))}
              className="input-field"
              required
            >
              <option value="">Select teacher</option>
              {teachers.map((t) => (
                <option key={t.id || t.uid} value={t.id || t.uid}>{t.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="ab-date" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Start date
              </label>
              <input
                id="ab-date"
                type="date"
                value={bulkForm.startDate}
                onChange={(e) => setBulkForm((p) => ({ ...p, startDate: e.target.value }))}
                className="input-field"
                required
              />
            </div>
            <div>
              <label htmlFor="ab-mode" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Apply to
              </label>
              <select
                id="ab-mode"
                value={bulkForm.mode}
                onChange={(e) => setBulkForm((p) => ({ ...p, mode: e.target.value }))}
                className="input-field"
              >
                <option value="1">Selected day</option>
                <option value="5">Weekdays (7 days)</option>
                <option value="7">All 7 days</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="ab-from" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                From
              </label>
              <select
                id="ab-from"
                value={bulkForm.fromHour}
                onChange={(e) => setBulkForm((p) => ({ ...p, fromHour: e.target.value }))}
                className="input-field"
              >
                {HOURS.map((h) => <option key={h} value={h}>{formatHour(h)}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="ab-to" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Until
              </label>
              <select
                id="ab-to"
                value={bulkForm.toHour}
                onChange={(e) => setBulkForm((p) => ({ ...p, toHour: e.target.value }))}
                className="input-field"
              >
                {HOURS.map((h) => <option key={h + 1} value={h + 1}>{formatHour(h + 1)}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="ab-action" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Availability
            </label>
            <select
              id="ab-action"
              value={bulkForm.action}
              onChange={(e) => setBulkForm((p) => ({ ...p, action: e.target.value }))}
              className="input-field"
            >
              <option value="available">Mark available</option>
              <option value="unavailable">Mark unavailable (skips booked)</option>
            </select>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setShowBulk(false)} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving..." : "Save hours"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Schedule Class Modal */}
      <Modal isOpen={showBook} onClose={() => setShowBook(false)} title="Schedule class">
        <form onSubmit={handleBookSubmit} className="space-y-4">
          <div>
            <label htmlFor="bk-course" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Course
            </label>
            <select
              id="bk-course"
              value={bookForm.courseId}
              onChange={(e) => setBookForm((p) => ({ ...p, courseId: e.target.value }))}
              className="input-field"
              required
            >
              <option value="">Select course</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="bk-teacher" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Teacher
            </label>
            <select
              id="bk-teacher"
              value={bookForm.teacherId}
              onChange={(e) => setBookForm((p) => ({ ...p, teacherId: e.target.value }))}
              className="input-field"
              required
            >
              <option value="">Select teacher</option>
              {teachers.map((t) => <option key={t.id || t.uid} value={t.id || t.uid}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="bk-title" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Topic
            </label>
            <input
              id="bk-title"
              type="text"
              value={bookForm.title}
              onChange={(e) => setBookForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g., Loops in Python"
              className="input-field"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="bk-date" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Date
              </label>
              <input
                id="bk-date"
                type="date"
                value={bookForm.date}
                onChange={(e) => setBookForm((p) => ({ ...p, date: e.target.value }))}
                className="input-field"
                required
              />
            </div>
            <div>
              <label htmlFor="bk-hour" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Start hour (60 min)
              </label>
              <select
                id="bk-hour"
                value={bookForm.hour}
                onChange={(e) => setBookForm((p) => ({ ...p, hour: e.target.value }))}
                className="input-field"
              >
                {HOURS.map((h) => <option key={h} value={h}>{formatHour(h)}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="bk-link" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Meeting link (optional)
            </label>
            <input
              id="bk-link"
              type="url"
              value={bookForm.meetingLink}
              onChange={(e) => setBookForm((p) => ({ ...p, meetingLink: e.target.value }))}
              placeholder="https://meet.google.com/..."
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setShowBook(false)} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Scheduling..." : "Schedule class"}
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
