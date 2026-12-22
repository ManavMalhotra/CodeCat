"use client";

import React, { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import { CardSkeleton, EmptyState, Table, Modal, Badge } from "../../components/ui";
import { getTeacherClasses, getAllCourses, getEnrollmentsByCourse, getUserById } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

export default function TeacherStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const { profile } = useAuth();

  useEffect(() => {
    async function load() {
      try {
        const [coursesRes, classesRes] = await Promise.all([
          getAllCourses(),
          getTeacherClasses().catch(() => ({ data: [] })),
        ]);
        const allCourses = coursesRes.data || [];
        const myCourses = allCourses.filter(
          (c) => (c.teacherIds || []).includes(profile?.id) || c.teacherId === profile?.id
        );
        const teacherClasses = classesRes.data || [];

        const courseEnrollments = await Promise.all(
          myCourses.map((c) =>
            getEnrollmentsByCourse(c.id)
              .then((r) => ({ course: c, enrollments: r.data || [] }))
              .catch(() => ({ course: c, enrollments: [] }))
          )
        );

        const studentMap = {};

        for (const ce of courseEnrollments) {
          for (const en of ce.enrollments || []) {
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

        for (const cls of teacherClasses) {
          const sId = cls.studentId;
          if (!sId) continue;
          if (!studentMap[sId]) {
            studentMap[sId] = {
              id: sId,
              name: cls.studentName || "",
              email: cls.studentEmail || "",
              courses: cls.courseName ? [cls.courseName] : [],
              totalClasses: 0,
              completedClasses: 0,
              nextClass: null,
              profile: null,
            };
          }
          studentMap[sId].totalClasses += 1;
          if (cls.status === "completed") {
            studentMap[sId].completedClasses += 1;
          }
          const rawTime = cls.scheduledAt || cls.startTime;
          const ts = typeof rawTime === "number" ? rawTime : rawTime ? Number(rawTime) || new Date(rawTime).getTime() : null;
          if (cls.status === "scheduled" && ts && !Number.isNaN(ts)) {
            if (!studentMap[sId].nextClass || ts < studentMap[sId].nextClass) {
              studentMap[sId].nextClass = ts;
            }
          }
        }

        const studentIds = Object.keys(studentMap);
        const userResults = await Promise.all(
          studentIds.map((id) =>
            getUserById(id)
              .then((r) => ({ id, user: r.data }))
              .catch(() => ({ id, user: null }))
          )
        );

        userResults.forEach(({ id, user }) => {
          if (!user || !studentMap[id]) return;
          studentMap[id].profile = user;
          studentMap[id].name = user.name || studentMap[id].name;
          studentMap[id].email = user.email || studentMap[id].email;
        });

        const list = Object.values(studentMap).map((s) => ({
          ...s,
          name: s.name || s.email || s.id.slice(0, 12) + "...",
          email: s.email || "--",
          course: s.courses.length ? s.courses.join(", ") : "--",
        }));

        setStudents(list);
      } catch (e) {
        console.error(e);
        toast.error("Failed to load student data");
      } finally {
        setLoading(false);
      }
    }

    if (profile?.id) {
      load();
    }
  }, [profile]);

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.course.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      key: "name",
      label: "Student",
      render: (val, row) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-brand-50 border border-brand-200 flex items-center justify-center text-sm font-bold text-brand-700 shrink-0">
            {val?.charAt(0)?.toUpperCase() || "?"}
          </div>
          <div>
            <button
              type="button"
              onClick={() => setSelectedStudent(row)}
              className="text-sm font-semibold text-light-text hover:text-brand-700 transition-colors text-left"
            >
              {val}
            </button>
            <div className="text-xs text-light-text-secondary">{row.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: "course",
      label: "Course",
      render: (val) => (
        <span className="text-xs text-light-text-secondary">{val}</span>
      ),
    },
    {
      key: "completedClasses",
      label: "Completed",
      render: (val, row) => (
        <span className="text-sm font-semibold text-light-text">
          {val}/{row.totalClasses}
        </span>
      ),
    },
    {
      key: "attendance",
      label: "Attendance",
      render: (_, row) => {
        const pct =
          row.totalClasses > 0
            ? Math.round((row.completedClasses / row.totalClasses) * 100)
            : 0;
        return (
          <div className="flex items-center gap-2">
            <div className="w-20 h-1.5 bg-light-border rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-xs text-emerald-700 font-medium">{pct}%</span>
          </div>
        );
      },
    },
    {
      key: "nextClass",
      label: "Next Class",
      render: (val) =>
        val ? (
          <span className="text-xs text-light-text-secondary">
            {new Date(val).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </span>
        ) : (
          <span className="text-xs text-light-text-secondary">None scheduled</span>
        ),
    },
    {
      key: "actions",
      label: "Profile",
      render: (_, row) => (
        <button
          type="button"
          onClick={() => setSelectedStudent(row)}
          className="px-3 py-1.5 rounded-lg border border-light-border bg-light-card text-light-text hover:bg-light-hover text-xs font-semibold transition-colors"
        >
          View Profile
        </button>
      ),
    },
  ];

  return (
    <Layout
      title="Students"
      subtitle={`${filtered.length} student${filtered.length !== 1 ? "s" : ""} in your classes`}
    >
      <div className="mb-6">
        <div className="relative max-w-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search students by name, email, or course..."
            className="input-field"
          />
        </div>
      </div>

      <div className="glass-card p-6">
        {loading ? (
          <div className="space-y-4">
            {Array(5).fill(0).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="◉"
            title="No students yet"
            description="Students will appear here once they enroll in your courses"
          />
        ) : (
          <Table columns={columns} data={filtered} />
        )}
      </div>

      <Modal
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title="Student Profile"
      >
        {selectedStudent && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-brand-50 border border-brand-200 flex items-center justify-center text-xl font-bold text-brand-700 shrink-0">
                {selectedStudent.name?.charAt(0)?.toUpperCase() || "?"}
              </div>
              <div className="min-w-0">
                <h3 className="text-lg font-bold text-light-text truncate">
                  {selectedStudent.name}
                </h3>
                <p className="text-sm text-light-text-secondary truncate">
                  {selectedStudent.email}
                </p>
                <div className="mt-1.5">
                  <Badge variant="student">
                    {selectedStudent.profile?.role || "student"}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-light-hover border border-light-border">
                <p className="text-xs text-light-text-secondary">Classes Completed</p>
                <p className="text-lg font-bold text-light-text mt-0.5">
                  {selectedStudent.completedClasses}/{selectedStudent.totalClasses}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-light-hover border border-light-border">
                <p className="text-xs text-light-text-secondary">Next Class</p>
                <p className="text-sm font-semibold text-light-text mt-1">
                  {selectedStudent.nextClass
                    ? new Date(selectedStudent.nextClass).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "None scheduled"}
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-light-text-secondary">
                  Enrolled Courses
                </p>
                <p className="mt-1 text-light-text">{selectedStudent.course}</p>
              </div>
              {selectedStudent.profile?.phone && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-light-text-secondary">
                    Phone
                  </p>
                  <p className="mt-1 text-light-text">{selectedStudent.profile.phone}</p>
                </div>
              )}
              {selectedStudent.profile?.bio && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-light-text-secondary">
                    Bio
                  </p>
                  <p className="mt-1 text-light-text">{selectedStudent.profile.bio}</p>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="px-4 py-2 rounded-xl border border-light-border bg-light-card text-light-text hover:bg-light-hover text-sm font-semibold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
}
