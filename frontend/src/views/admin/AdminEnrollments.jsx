"use client";

import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Plus, Users, BookOpen, User } from "lucide-react";
import toast from "react-hot-toast";
import Layout from "@/components/Layout";
import ProgressBar from "@/components/ProgressBar";
import {
  Badge,
  CardSkeleton,
  EmptyState,
  Modal,
  SectionCard,
  StatCard,
  Table,
} from "@/components/ui";
import {
  getEnrollmentRequests,
  approveEnrollmentRequest,
  rejectEnrollmentRequest,
  getAllCourses,
  getAllUsers,
  getEnrollmentsByCourse,
  getEnrollmentStats,
  adminEnrollStudent,
  assignEnrollmentTeacher,
} from "@/services/api";
import { queryKeys, STALE } from "@/lib/queryClient";
import { formatDate } from "@/lib/format";

export default function AdminEnrollments() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ studentId: "", courseId: "", teacherId: "" });
  const [assignModal, setAssignModal] = useState(null);
  const [assignTeacherId, setAssignTeacherId] = useState("");
  const [savingAssign, setSavingAssign] = useState(false);

  const coursesQ = useQuery({
    queryKey: queryKeys.courses,
    queryFn: () => getAllCourses().then((r) => r.data || []),
    staleTime: STALE.CATALOG,
  });
  const usersQ = useQuery({
    queryKey: queryKeys.allUsers,
    queryFn: () => getAllUsers().then((r) => r.data || []),
  });
  const reqQ = useQuery({
    queryKey: queryKeys.enrollmentRequests,
    queryFn: () => getEnrollmentRequests().then((r) => r.data || []),
    staleTime: STALE.LIVE,
  });
  const statsQ = useQuery({
    queryKey: queryKeys.enrollmentStats,
    queryFn: () => getEnrollmentStats().then((r) => r.data || null),
  });

  const courses = coursesQ.data || [];
  const users = usersQ.data || [];
  const courseIdsKey = courses.map((c) => c.id).join(",");

  const enrollMapQ = useQuery({
    queryKey: ["enrollments", "by-course-map", courseIdsKey],
    enabled: courses.length > 0,
    queryFn: async () => {
      const results = await Promise.all(
        courses.map((c) =>
          queryClient
            .fetchQuery({
              queryKey: queryKeys.enrollmentsByCourse(c.id),
              queryFn: () => getEnrollmentsByCourse(c.id).then((r) => r.data || []),
            })
            .then((enrolls) => [c.id, enrolls])
            .catch(() => [c.id, []])
        )
      );
      return Object.fromEntries(results);
    },
  });

  const enrollmentsByCourse = enrollMapQ.data || {};
  const weeklyCount = statsQ.data?.weeklyCount || 0;
  const monthlyCount = statsQ.data?.monthlyCount || 0;
  const loading = coursesQ.isLoading && usersQ.isLoading && reqQ.isLoading;

  const requests = useMemo(
    () =>
      (reqQ.data || []).map((req) => {
        const student = users.find((u) => (u.id || u.uid) === req.studentId);
        const course = courses.find((c) => c.id === req.courseId);
        return {
          ...req,
          studentName: student?.name || req.studentId,
          studentEmail: student?.email || "",
          courseName: course?.title || req.courseId,
        };
      }),
    [reqQ.data, users, courses]
  );

  const loadData = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.enrollmentRequests }),
      queryClient.invalidateQueries({ queryKey: queryKeys.enrollmentStats }),
      queryClient.invalidateQueries({ queryKey: ["enrollments"] }),
      queryClient.invalidateQueries({ queryKey: queryKeys.adminDashboard }),
    ]);

  const courseStats = courses.map((course) => {
    const enrolls = enrollmentsByCourse[course.id] || [];
    const maxSeats = course.maxStudents || 30;
    const enrolled = enrolls.length;
    return {
      ...course,
      enrolled,
      maxSeats,
      available: Math.max(0, maxSeats - enrolled),
      occupancy: Math.round((enrolled / maxSeats) * 100),
    };
  });

  const totalEnrollments = Object.values(enrollmentsByCourse).reduce((s, e) => s + e.length, 0);
  const uniqueStudents = new Set(
    Object.values(enrollmentsByCourse).flat().map((e) => e.studentId)
  ).size;

  const teachers = useMemo(
    () => users.filter((u) => ["teacher", "admin"].includes((u.role || "").toLowerCase())),
    [users]
  );

  const userMap = useMemo(() => {
    const m = {};
    users.forEach((u) => {
      m[u.id || u.uid] = u;
    });
    return m;
  }, [users]);

  const courseMap = useMemo(() => {
    const m = {};
    courses.forEach((c) => {
      m[c.id] = c;
    });
    return m;
  }, [courses]);

  const flatEnrollments = useMemo(
    () =>
      Object.entries(enrollmentsByCourse).flatMap(([courseId, list]) =>
        (list || []).map((en) => ({
          ...en,
          courseId: en.courseId || courseId,
          studentName: userMap[en.studentId]?.name || en.studentId,
          studentEmail: userMap[en.studentId]?.email || "",
          courseTitle: courseMap[en.courseId || courseId]?.title || en.courseId || courseId,
          defaultTeacherId: courseMap[en.courseId || courseId]?.teacherId || "",
        }))
      ),
    [enrollmentsByCourse, userMap, courseMap]
  );

  const handleEnroll = async (e) => {
    e.preventDefault();
    if (!form.studentId || !form.courseId) {
      toast.error("Please select both a student and a course.");
      return;
    }
    setSubmitting(true);
    try {
      await adminEnrollStudent(form.studentId, form.courseId, form.teacherId);
      toast.success("Student enrolled");
      setShowModal(false);
      setForm({ studentId: "", courseId: "", teacherId: "" });
      await loadData();
    } catch (err) {
      toast.error(err.message || "Failed to enroll student");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignTeacher = async (e) => {
    e.preventDefault();
    if (!assignModal?.id) return;
    setSavingAssign(true);
    try {
      await assignEnrollmentTeacher(assignModal.id, assignTeacherId);
      toast.success(assignTeacherId ? "Teacher assigned to enrollment" : "Cleared custom teacher assignment");
      setAssignModal(null);
      setAssignTeacherId("");
      await loadData();
    } catch (err) {
      toast.error(err.message || "Failed to assign teacher");
    } finally {
      setSavingAssign(false);
    }
  };

  const enrollmentColumns = [
    {
      key: "studentName",
      label: "Student",
      render: (val, row) => (
        <div>
          <div className="font-semibold text-[#1F1B18]">{val}</div>
          {row.studentEmail && <div className="text-xs text-[#665E57]">{row.studentEmail}</div>}
        </div>
      ),
    },
    {
      key: "courseTitle",
      label: "Course",
      render: (val) => <span className="text-sm text-[#524B45]">{val}</span>,
    },
    {
      key: "teacherId",
      label: "Assigned teacher",
      render: (tid, row) => {
        if (tid) {
          return (
            <span className="text-sm font-medium text-[#1F1B18]">
              {userMap[tid]?.name || userMap[tid]?.email || tid}
            </span>
          );
        }
        const fallback = row.defaultTeacherId ? userMap[row.defaultTeacherId]?.name : null;
        return fallback ? (
          <span className="text-xs text-[#665E57]">{fallback} (course default)</span>
        ) : (
          <span className="text-xs text-[#665E57]">Unassigned</span>
        );
      },
    },
    {
      key: "status",
      label: "Status",
      render: (val) => <Badge variant={val || "enrolled"}>{val || "enrolled"}</Badge>,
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
            setAssignModal(row);
            setAssignTeacherId(row.teacherId || "");
          }}
          className="btn-secondary"
        >
          {row.teacherId ? "Reassign" : "Assign teacher"}
        </button>
      ),
    },
  ];

  return (
    <Layout
      title="Enrollments"
      subtitle={`${totalEnrollments} total enrollments · ${requests.length} pending requests`}
      actions={
        <button
          type="button"
          onClick={() => {
            setForm({ studentId: "", courseId: "", teacherId: "" });
            setShowModal(true);
          }}
          className="btn-primary"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Enroll student
        </button>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
          ) : (
            <>
              <StatCard label="Unique students" value={uniqueStudents} icon={<Users />} color="indigo" />
              <StatCard label="Total enrollments" value={totalEnrollments} icon={<BookOpen />} color="emerald" />
              <StatCard label="Last 7 days" value={weeklyCount} icon={<CalendarDays />} color="brand" helper={`${monthlyCount} in last 30 days`} />
              <StatCard label="Pending requests" value={requests.length} color={requests.length > 0 ? "amber" : "neutral"} />
            </>
          )}
        </div>

        {/* Pending Requests */}
        <SectionCard title="Pending enrollment requests" padded={false}>
          {loading ? (
            <div className="p-5"><CardSkeleton lines={2} /></div>
          ) : requests.length === 0 ? (
            <EmptyState
              icon={<CalendarDays />}
              title="No pending requests"
              description="Student enrollment requests will appear here for review."
            />
          ) : (
            <div className="divide-y divide-[#F0EBE2]">
              {requests.map((r) => (
                <div
                  key={r.id}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F1B18]">
                        <User className="w-3.5 h-3.5 text-[#665E57]" aria-hidden="true" />
                        {r.studentName}
                      </span>
                      {r.studentEmail && (
                        <span className="text-xs text-[#665E57]">{r.studentEmail}</span>
                      )}
                    </div>
                    <div className="text-xs text-[#524B45] mt-1 flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5 text-[#C2410C]" aria-hidden="true" />
                        {r.courseName}
                      </span>
                      {r.createdAt && <span className="tabular-nums">· {formatDate(r.createdAt)}</span>}
                    </div>
                    {r.message && (
                      <p className="text-xs text-[#665E57] mt-1.5 italic">"{r.message}"</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await approveEnrollmentRequest(r.id);
                          toast.success("Enrollment approved");
                          await loadData();
                        } catch (err) {
                          toast.error(err.message || "Failed to approve request");
                        }
                      }}
                      className="btn-primary"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await rejectEnrollmentRequest(r.id);
                          toast.success("Enrollment rejected");
                          queryClient.setQueryData(queryKeys.enrollmentRequests, (prev = []) =>
                            prev.filter((x) => x.id !== r.id)
                          );
                        } catch (err) {
                          toast.error(err.message || "Failed to reject request");
                        }
                      }}
                      className="btn-ghost text-[#B91C1C] hover:bg-[#FEF2F2]"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        {/* Course Capacity */}
        <SectionCard title="Course capacity overview">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} lines={2} />)}
            </div>
          ) : courseStats.length === 0 ? (
            <p className="text-sm text-[#665E57]">No courses created yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {courseStats.map((course) => (
                <div key={course.id} className="rounded-xl bg-[#FAF7F2] border border-[#E6DFD5] p-4">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <p className="text-sm font-semibold text-[#1F1B18] truncate">{course.title}</p>
                    <Badge variant={course.occupancy >= 80 ? "warning" : "success"}>
                      {course.occupancy}%
                    </Badge>
                  </div>
                  <ProgressBar
                    progress={course.occupancy}
                    color={course.occupancy >= 80 ? "brand" : "success"}
                    height="h-1.5"
                  />
                  <div className="flex items-center justify-between text-xs text-[#665E57] mt-2 tabular-nums">
                    <span>{course.enrolled} / {course.maxSeats} seats</span>
                    <span>{course.available} open</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        {/* Active Enrollments & Teacher Pairing */}
        <SectionCard
          title="Student enrollments & assigned teachers"
          description="Assign a dedicated teacher override per student enrollment, or leave blank to use the course default."
          padded={false}
        >
          {loading ? (
            <div className="p-5"><CardSkeleton lines={2} /></div>
          ) : (
            <Table
              columns={enrollmentColumns}
              data={flatEnrollments}
              emptyIcon={<Users />}
              emptyText="No active enrollments yet."
            />
          )}
        </SectionCard>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Enroll student">
        <form onSubmit={handleEnroll} className="space-y-4">
          <div>
            <label htmlFor="ae-student" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Student
            </label>
            <select
              id="ae-student"
              value={form.studentId}
              onChange={(e) => setForm((p) => ({ ...p, studentId: e.target.value }))}
              className="input-field"
              required
            >
              <option value="">Choose a student</option>
              {users
                .filter((u) => u.role?.toLowerCase() === "student")
                .map((s) => (
                  <option key={s.id || s.uid} value={s.id || s.uid}>
                    {s.name || s.email} ({s.email})
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label htmlFor="ae-course" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Course
            </label>
            <select
              id="ae-course"
              value={form.courseId}
              onChange={(e) => setForm((p) => ({ ...p, courseId: e.target.value }))}
              className="input-field"
              required
            >
              <option value="">Choose a course</option>
              {courseStats.map((c) => (
                <option key={c.id} value={c.id} disabled={c.available <= 0}>
                  {c.title} ({c.available} seats open)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ae-teacher" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Assigned teacher (optional)
            </label>
            <select
              id="ae-teacher"
              value={form.teacherId}
              onChange={(e) => setForm((p) => ({ ...p, teacherId: e.target.value }))}
              className="input-field"
            >
              <option value="">Use course default teacher</option>
              {teachers.map((t) => (
                <option key={t.id || t.uid} value={t.id || t.uid}>
                  {t.name || t.email} ({t.email})
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? "Enrolling..." : "Enroll student"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(assignModal)}
        onClose={() => setAssignModal(null)}
        title="Assign teacher"
        subtitle={assignModal ? `${assignModal.studentName} · ${assignModal.courseTitle}` : ""}
      >
        <form onSubmit={handleAssignTeacher} className="space-y-4">
          <div>
            <label htmlFor="asg-teacher" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Teacher for this enrollment
            </label>
            <select
              id="asg-teacher"
              value={assignTeacherId}
              onChange={(e) => setAssignTeacherId(e.target.value)}
              className="input-field"
            >
              <option value="">Use course default teacher</option>
              {teachers.map((t) => (
                <option key={t.id || t.uid} value={t.id || t.uid}>
                  {t.name || t.email} ({t.email})
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setAssignModal(null)} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={savingAssign} className="btn-primary">
              {savingAssign ? "Saving..." : "Save assignment"}
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
