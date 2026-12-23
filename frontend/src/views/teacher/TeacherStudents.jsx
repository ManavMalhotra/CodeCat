"use client";

import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ClipboardList, ExternalLink, Search, Users } from "lucide-react";
import toast from "react-hot-toast";
import Layout from "@/components/Layout";
import ProgressBar from "@/components/ProgressBar";
import {
  Avatar,
  Badge,
  CardSkeleton,
  EmptyState,
  FilterTabs,
  Modal,
  SectionCard,
  Table,
} from "@/components/ui";
import {
  getTeacherClasses,
  getAllCourses,
  getEnrollmentsByCourse,
  getAssignmentsByCourse,
  getSubmissionsByAssignment,
  updateSubmission,
  getUserById,
} from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { queryKeys, STALE } from "@/lib/queryClient";
import { formatDate } from "@/lib/format";

export default function TeacherStudents() {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("students");
  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [reviewItem, setReviewItem] = useState(null);
  const [reviewForm, setReviewForm] = useState({ feedback: "", grade: "", status: "reviewed" });
  const [savingReview, setSavingReview] = useState(false);

  const dataQ = useQuery({
    queryKey: ["teacher-students-bundle", profile?.id],
    enabled: Boolean(profile?.id),
    queryFn: async () => {
      const [coursesData, classesData] = await Promise.all([
        queryClient.fetchQuery({
          queryKey: queryKeys.courses,
          queryFn: () => getAllCourses().then((r) => r.data || []),
          staleTime: STALE.CATALOG,
        }),
        queryClient
          .fetchQuery({
            queryKey: queryKeys.teacherClasses(profile.id),
            queryFn: () => getTeacherClasses().then((r) => r.data || []),
            staleTime: STALE.LIVE,
          })
          .catch(() => []),
      ]);
      const myCourses = coursesData.filter(
        (c) => (c.teacherIds || []).includes(profile.id) || c.teacherId === profile.id
      );

      const [enrollResults, assignResults] = await Promise.all([
        Promise.all(
          myCourses.map((c) =>
            queryClient
              .fetchQuery({
                queryKey: queryKeys.enrollmentsByCourse(c.id),
                queryFn: () => getEnrollmentsByCourse(c.id).then((r) => r.data || []),
              })
              .then((enrollments) => ({ course: c, enrollments }))
              .catch(() => ({ course: c, enrollments: [] }))
          )
        ),
        Promise.all(
          myCourses.map((c) =>
            queryClient
              .fetchQuery({
                queryKey: queryKeys.courseAssignments(c.id),
                queryFn: () => getAssignmentsByCourse(c.id).then((r) => r.data || []),
              })
              .then((list) => list.map((a) => ({ ...a, courseTitle: c.title })))
              .catch(() => [])
          )
        ),
      ]);

      const studentMap = {};
      for (const ce of enrollResults) {
        for (const en of ce.enrollments) {
          const sId = en.studentId;
          if (!sId) continue;
          if (!studentMap[sId]) {
            studentMap[sId] = {
              id: sId,
              name: en.studentName || "",
              email: en.studentEmail || en.email || "",
              courses: [],
              totalClasses: 0,
              completedClasses: 0,
              nextClass: null,
              profile: null,
            };
          }
          if (!studentMap[sId].courses.includes(ce.course.title)) {
            studentMap[sId].courses.push(ce.course.title);
          }
        }
      }

      for (const cls of classesData) {
        const sId = cls.studentId;
        if (!sId) continue;
        if (!studentMap[sId]) {
          studentMap[sId] = {
            id: sId,
            name: "",
            email: "",
            courses: [],
            totalClasses: 0,
            completedClasses: 0,
            nextClass: null,
            profile: null,
          };
        }
        studentMap[sId].totalClasses += 1;
        if (cls.status === "completed") studentMap[sId].completedClasses += 1;
        if (cls.status === "scheduled" && cls.startTime) {
          const ts = new Date(cls.startTime).getTime();
          if (!Number.isNaN(ts) && (!studentMap[sId].nextClass || ts < studentMap[sId].nextClass)) {
            studentMap[sId].nextClass = ts;
          }
        }
      }

      const assignments = assignResults.flat();
      const subRes = await Promise.allSettled(
        assignments.map((a) =>
          queryClient
            .fetchQuery({
              queryKey: queryKeys.assignmentSubmissions(a.id),
              queryFn: () => getSubmissionsByAssignment(a.id).then((r) => r.data || []),
            })
            .then((list) =>
              list.map((s) => ({
                ...s,
                assignmentTitle: a.title,
                courseTitle: a.courseTitle,
              }))
            )
        )
      );
      const allSubs = subRes.filter((r) => r.status === "fulfilled").flatMap((r) => r.value);

      const allUserIds = [
        ...new Set([...Object.keys(studentMap), ...allSubs.map((s) => s.studentId)].filter(Boolean)),
      ];
      const uRes = await Promise.allSettled(
        allUserIds.map((id) =>
          queryClient
            .fetchQuery({
              queryKey: queryKeys.user(id),
              queryFn: () => getUserById(id).then((r) => r.data),
              staleTime: STALE.CATALOG,
            })
            .then((u) => [id, u])
        )
      );
      const uMap = {};
      uRes.forEach((r) => {
        if (r.status === "fulfilled" && r.value[1]) {
          uMap[r.value[0]] = r.value[1];
          if (studentMap[r.value[0]]) {
            studentMap[r.value[0]].profile = r.value[1];
            studentMap[r.value[0]].name = r.value[1].name || studentMap[r.value[0]].name;
            studentMap[r.value[0]].email = r.value[1].email || studentMap[r.value[0]].email;
          }
        }
      });

      const students = Object.values(studentMap).map((s) => ({
        ...s,
        name: s.name || s.email || s.id.slice(0, 8),
        email: s.email || "—",
        course: s.courses.length ? s.courses.join(", ") : "—",
      }));

      return { students, submissions: allSubs, userMap: uMap };
    },
  });

  const students = dataQ.data?.students || [];
  const submissions = dataQ.data?.submissions || [];
  const userMap = dataQ.data?.userMap || {};
  const loading = dataQ.isLoading;

  const load = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["submissions"] }),
      queryClient.invalidateQueries({ queryKey: ["teacher-students-bundle", profile?.id] }),
      queryClient.invalidateQueries({ queryKey: ["teacher-pending-reviews", profile?.id] }),
    ]);

  const handleSaveReview = async (e) => {
    e.preventDefault();
    if (!reviewItem) return;
    setSavingReview(true);
    try {
      const payload = {
        feedback: reviewForm.feedback.trim(),
        status: reviewForm.grade !== "" ? "graded" : "reviewed",
      };
      if (reviewForm.grade !== "") {
        payload.grade = Number(reviewForm.grade);
      }
      await updateSubmission(reviewItem.id, payload);
      toast.success("Feedback saved");
      setReviewItem(null);
      await load();
    } catch (err) {
      toast.error(err.message || "Failed to save feedback");
    } finally {
      setSavingReview(false);
    }
  };

  const q = search.trim().toLowerCase();
  const filteredStudents = useMemo(
    () =>
      students.filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.course.toLowerCase().includes(q)
      ),
    [students, q]
  );

  const pendingSubCount = submissions.filter((s) => !s.feedback && s.status === "submitted").length;

  const studentColumns = [
    {
      key: "name",
      label: "Student",
      render: (val, row) => (
        <div className="flex items-center gap-3">
          <Avatar name={val} src={row.profile?.avatarUrl} role="student" size="sm" tone={val} />
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => setSelectedStudent(row)}
              className="font-semibold text-[#1F1B18] hover:text-[#9A3412] text-left truncate block"
            >
              {val}
            </button>
            <div className="text-xs text-[#665E57] truncate">{row.email}</div>
          </div>
        </div>
      ),
    },
    { key: "course", label: "Courses", cellClassName: "max-w-[260px] truncate text-[#524B45]" },
    {
      key: "completedClasses",
      label: "Attendance",
      render: (val, row) => {
        const pct = row.totalClasses > 0 ? Math.round((val / row.totalClasses) * 100) : 0;
        return (
          <div className="flex items-center gap-2.5 min-w-[140px]">
            <ProgressBar progress={pct} height="h-1.5" color="success" />
            <span className="text-xs font-semibold text-[#524B45] tabular-nums shrink-0">
              {val}/{row.totalClasses}
            </span>
          </div>
        );
      },
    },
    {
      key: "nextClass",
      label: "Next class",
      render: (val) => (
        <span className="text-xs text-[#665E57] tabular-nums">
          {val ? formatDate(val) : "None"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "",
      className: "text-right",
      cellClassName: "text-right",
      render: (_, row) => (
        <button
          type="button"
          onClick={() => setSelectedStudent(row)}
          className="btn-secondary"
        >
          Profile
        </button>
      ),
    },
  ];

  const subColumns = [
    {
      key: "assignmentTitle",
      label: "Assignment",
      render: (val, row) => (
        <div>
          <div className="font-semibold text-[#1F1B18]">{val || "Assignment"}</div>
          <div className="text-xs text-[#665E57]">{row.courseTitle}</div>
        </div>
      ),
    },
    {
      key: "studentId",
      label: "Student",
      render: (id) => userMap[id]?.name || id?.slice(0, 8) || "Student",
    },
    {
      key: "fileName",
      label: "File",
      render: (val, row) =>
        row.fileUrl ? (
          <a
            href={row.fileUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A3412] hover:underline"
          >
            {val || "Open file"}
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        ) : (
          <span className="text-xs text-[#665E57]">{val || "—"}</span>
        ),
    },
    {
      key: "status",
      label: "Status",
      render: (val, row) => (
        <div className="flex items-center gap-2">
          <Badge variant={val || "submitted"}>{val || "submitted"}</Badge>
          {row.grade != null && <span className="text-xs font-semibold tabular-nums text-[#166534]">{row.grade}</span>}
        </div>
      ),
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
            setReviewItem(row);
            setReviewForm({
              feedback: row.feedback || "",
              grade: row.grade != null ? String(row.grade) : "",
              status: row.status || "reviewed",
            });
          }}
          className="btn-secondary"
        >
          {row.feedback ? "Edit feedback" : "Review"}
        </button>
      ),
    },
  ];

  return (
    <Layout
      title="Students"
      subtitle="View enrolled learners and review submitted homework"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <FilterTabs
          tabs={[
            { id: "students", label: "Students", count: students.length },
            { id: "submissions", label: "Submissions", count: pendingSubCount },
          ]}
          active={tab}
          onChange={setTab}
        />

        {tab === "students" && (
          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-[#665E57] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students..."
              className="input-field pl-10"
            />
          </div>
        )}
      </div>

      <SectionCard padded={false}>
        {loading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} lines={2} />)}
          </div>
        ) : tab === "students" ? (
          <Table
            columns={studentColumns}
            data={filteredStudents}
            emptyIcon={<Users />}
            emptyText="No students found in your courses or classes."
          />
        ) : (
          <Table
            columns={subColumns}
            data={submissions}
            emptyIcon={<ClipboardList />}
            emptyText="No student homework submissions yet."
          />
        )}
      </SectionCard>

      {/* Student Profile Modal */}
      <Modal
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title="Student profile"
      >
        {selectedStudent && (
          <div className="space-y-5">
            <div className="flex items-center gap-3.5">
              <Avatar name={selectedStudent.name} src={selectedStudent.profile?.avatarUrl} role="student" size="lg" tone={selectedStudent.name} />
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-[#1F1B18] truncate">
                  {selectedStudent.name}
                </h3>
                <p className="text-sm text-[#665E57] truncate">{selectedStudent.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE9E0] p-3.5">
                <div className="text-xs text-[#665E57]">Classes attended</div>
                <div className="text-lg font-semibold text-[#1F1B18] tabular-nums mt-0.5">
                  {selectedStudent.completedClasses} / {selectedStudent.totalClasses}
                </div>
              </div>
              <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE9E0] p-3.5">
                <div className="text-xs text-[#665E57]">Next class</div>
                <div className="text-sm font-semibold text-[#1F1B18] tabular-nums mt-1">
                  {selectedStudent.nextClass ? formatDate(selectedStudent.nextClass) : "None scheduled"}
                </div>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <div className="text-xs font-semibold text-[#665E57]">Courses</div>
                <p className="text-[#1F1B18] mt-0.5">{selectedStudent.course}</p>
              </div>
              {selectedStudent.profile?.phone && (
                <div>
                  <div className="text-xs font-semibold text-[#665E57]">Phone</div>
                  <p className="text-[#1F1B18] mt-0.5">{selectedStudent.profile.phone}</p>
                </div>
              )}
              {selectedStudent.profile?.bio && (
                <div>
                  <div className="text-xs font-semibold text-[#665E57]">Bio</div>
                  <p className="text-[#524B45] mt-0.5">{selectedStudent.profile.bio}</p>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button type="button" onClick={() => setSelectedStudent(null)} className="btn-secondary">
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Review Submission Modal */}
      <Modal
        isOpen={Boolean(reviewItem)}
        onClose={() => setReviewItem(null)}
        title="Review submission"
        subtitle={reviewItem?.assignmentTitle}
      >
        {reviewItem && (
          <form onSubmit={handleSaveReview} className="space-y-4">
            <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE9E0] p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-medium text-[#1F1B18] truncate">
                  {reviewItem.fileName || "Submission file"}
                </div>
                <div className="text-xs text-[#665E57]">
                  {userMap[reviewItem.studentId]?.name || "Student"}
                </div>
              </div>
              {reviewItem.fileUrl && (
                <a
                  href={reviewItem.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary shrink-0"
                >
                  Open
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
            <div>
              <label htmlFor="rev-grade" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Score (optional)
              </label>
              <input
                id="rev-grade"
                type="number"
                min="0"
                max="100"
                value={reviewForm.grade}
                onChange={(e) => setReviewForm((p) => ({ ...p, grade: e.target.value }))}
                placeholder="e.g., 90"
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="rev-feedback" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Teacher feedback
              </label>
              <textarea
                id="rev-feedback"
                rows={4}
                value={reviewForm.feedback}
                onChange={(e) => setReviewForm((p) => ({ ...p, feedback: e.target.value }))}
                placeholder="Share clear next steps and what went well..."
                className="input-field resize-none"
                required
              />
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button type="button" onClick={() => setReviewItem(null)} className="btn-ghost">
                Cancel
              </button>
              <button type="submit" disabled={savingReview} className="btn-primary">
                {savingReview ? "Saving..." : "Save review"}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </Layout>
  );
}
