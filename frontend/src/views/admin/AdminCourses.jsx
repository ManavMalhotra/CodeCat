"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Plus } from "lucide-react";
import toast from "react-hot-toast";
import Layout from "@/components/Layout";
import {
  Badge,
  CardSkeleton,
  EmptyState,
  FilterTabs,
  Modal,
  SectionCard,
  StatCard,
  Table,
} from "@/components/ui";
import { usePlatformConfig } from "@/context/PlatformConfigContext";
import {
  getAllCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  getEnrollmentsByCourse,
  getAllUsers,
  getUserById,
  updateCourseStatus,
} from "@/services/api";
import { queryKeys, STALE } from "@/lib/queryClient";

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "programming",
  price: 0,
  maxStudents: 30,
  teacherId: "",
  teacherIds: [],
  duration: 0,
  level: "beginner",
  format: "hybrid",
  totalClasses: 0,
  modules: "",
  isPublished: true,
};

export default function AdminCourses() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { formatMoney, currencySymbol } = usePlatformConfig();

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [detailsCourse, setDetailsCourse] = useState(null);
  const [courseStudents, setCourseStudents] = useState([]);
  const [detailsTeachers, setDetailsTeachers] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const coursesQ = useQuery({
    queryKey: queryKeys.courses,
    queryFn: () => getAllCourses().then((r) => r.data || []),
    staleTime: STALE.CATALOG,
  });
  const usersQ = useQuery({
    queryKey: queryKeys.allUsers,
    queryFn: () => getAllUsers().then((r) => r.data || []),
  });

  const rawCourses = coursesQ.data || [];
  const courseIdsKey = rawCourses.map((c) => c.id).join(",");

  const countsQ = useQuery({
    queryKey: ["enrollments", "counts", courseIdsKey],
    enabled: rawCourses.length > 0,
    queryFn: async () => {
      const results = await Promise.all(
        rawCourses.map((c) =>
          queryClient
            .fetchQuery({
              queryKey: queryKeys.enrollmentsByCourse(c.id),
              queryFn: () => getEnrollmentsByCourse(c.id).then((r) => r.data || []),
            })
            .then((list) => [c.id, list.length])
            .catch(() => [c.id, 0])
        )
      );
      return Object.fromEntries(results);
    },
  });

  const users = usersQ.data || [];
  const loading = coursesQ.isLoading;
  const courses = useMemo(() => {
    const enrollMap = countsQ.data || {};
    return rawCourses.map((c) => ({
      ...c,
      teacherCount:
        (Array.isArray(c.teacherIds) && c.teacherIds.length) ||
        (typeof c.teacherId === "string" && c.teacherId.trim() !== "" ? 1 : 0),
      studentCount: enrollMap[c.id] || 0,
    }));
  }, [rawCourses, countsQ.data]);

  const fetchCourses = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.courses }),
      queryClient.invalidateQueries({ queryKey: queryKeys.adminDashboard }),
    ]);

  const usersMap = useMemo(() => {
    const m = {};
    users.forEach((u) => {
      m[u.uid || u.id] = u;
    });
    return m;
  }, [users]);

  const teacherList = useMemo(
    () =>
      users.filter(
        (u) => u.role?.toLowerCase() === "teacher" || u.role?.toLowerCase() === "admin"
      ),
    [users]
  );

  const categoryTabs = useMemo(() => {
    const counts = { all: courses.length };
    courses.forEach((c) => {
      const k = (c.category || "general").toLowerCase();
      counts[k] = (counts[k] || 0) + 1;
    });
    return Object.entries(counts).map(([id, count]) => ({
      id,
      label: id === "all" ? "All" : id,
      count,
    }));
  }, [courses]);

  const filtered = useMemo(
    () =>
      courses.filter(
        (c) =>
          selectedCategory === "all" ||
          (c.category || "general").toLowerCase() === selectedCategory
      ),
    [courses, selectedCategory]
  );

  const openCourseDetails = async (course) => {
    setDetailsCourse(course);
    setLoadingDetails(true);
    try {
      const enrolls = await queryClient.fetchQuery({
        queryKey: queryKeys.enrollmentsByCourse(course.id),
        queryFn: () => getEnrollmentsByCourse(course.id).then((r) => r.data || []),
      });
      setCourseStudents(
        enrolls.map((en) => ({
          ...en,
          user: usersMap[en.studentId || en.userId] || null,
        }))
      );
      const teacherIds =
        Array.isArray(course.teacherIds) && course.teacherIds.length
          ? course.teacherIds
          : course.teacherId
            ? [course.teacherId]
            : [];
      const missing = teacherIds.filter((tid) => !usersMap[tid]);
      const fetched = await Promise.all(
        missing.map((id) =>
          getUserById(id)
            .then((r) => [id, r.data])
            .catch(() => [id, null])
        )
      );
      const fetchedMap = Object.fromEntries(fetched);
      setDetailsTeachers(teacherIds.map((id) => usersMap[id] || fetchedMap[id] || null));
    } catch {
      setCourseStudents([]);
      setDetailsTeachers([]);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleOpenModal = (course = null) => {
    if (course) {
      setEditingId(course.id);
      const existingIds = Array.isArray(course.teacherIds)
        ? [...new Set(course.teacherIds.filter(Boolean))]
        : course.teacherId
          ? [course.teacherId]
          : [];
      setForm({
        title: course.title || "",
        description: course.description || "",
        category: course.category || "general",
        price: course.price || 0,
        maxStudents: course.maxStudents || 30,
        teacherId: course.teacherId || existingIds[0] || "",
        teacherIds: existingIds,
        duration: course.duration || 0,
        level: course.level || "beginner",
        format: course.format || "hybrid",
        totalClasses: course.totalClasses || 0,
        modules: course.modules || "",
        isPublished: course.isPublished !== false,
      });
    } else {
      setEditingId(null);
      setForm(EMPTY_FORM);
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      toast.error("Please enter a title and description.");
      return;
    }
    try {
      const mergedTeacherIds = [
        ...new Set(
          [form.teacherId, ...(Array.isArray(form.teacherIds) ? form.teacherIds : [])].filter(Boolean)
        ),
      ];
      const primaryTeacherId = form.teacherId || mergedTeacherIds[0] || "";
      const assignedTeacher = teacherList.find((t) => (t.uid || t.id) === primaryTeacherId);
      const payload = {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        price: parseFloat(form.price) || 0,
        maxStudents: Math.min(Math.max(parseInt(form.maxStudents, 10) || 30, 1), 120),
        duration: parseInt(form.duration, 10) || 0,
        totalClasses: parseInt(form.totalClasses, 10) || 0,
        teacherId: primaryTeacherId,
        teacherIds: mergedTeacherIds,
        teacherName: assignedTeacher?.name || undefined,
        isPublished: form.isPublished !== false,
      };
      if (editingId) {
        await updateCourse(editingId, payload);
        toast.success("Course updated");
      } else {
        await createCourse({
          ...payload,
          id: `course_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        });
        toast.success("Course created");
      }
      setShowModal(false);
      setForm(EMPTY_FORM);
      await fetchCourses();
    } catch (err) {
      toast.error(err.message || "Failed to save course");
    }
  };

  const handleTogglePublish = async (id, currentStatus) => {
    try {
      await updateCourseStatus(id, !currentStatus);
      toast.success(currentStatus ? "Course moved to draft" : "Course published");
      await fetchCourses();
    } catch {
      toast.error("Failed to update course status");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this course?")) return;
    setDeletingId(id);
    try {
      await deleteCourse(id);
      toast.success("Course deleted");
      await fetchCourses();
    } catch (err) {
      toast.error(err.message || "Failed to delete course");
    } finally {
      setDeletingId(null);
    }
  };

  const totalEnrollments = courses.reduce((sum, c) => sum + c.studentCount, 0);
  const avgEnrollments = courses.length > 0 ? Math.round(totalEnrollments / courses.length) : 0;
  const totalAssignedTeachers = courses.reduce((sum, c) => sum + c.teacherCount, 0);

  const columns = [
    {
      key: "title",
      label: "Course",
      render: (val, row) => (
        <div>
          <button
            type="button"
            onClick={() => openCourseDetails(row)}
            className="font-semibold text-[#1F1B18] hover:text-[#9A3412] text-left"
          >
            {val}
          </button>
          <div className="text-xs text-[#665E57]">
            {(() => {
              const ids = [...new Set([row.teacherId, ...(row.teacherIds || [])].filter(Boolean))];
              if (ids.length === 0) return row.teacherName || "Unassigned";
              const names = ids.map((id) => usersMap[id]?.name || (id === row.teacherId ? row.teacherName : null)).filter(Boolean);
              if (names.length === 0) return `${ids.length} assigned`;
              return ids.length > 1 ? `${names[0]} +${ids.length - 1}` : names[0];
            })()}
          </div>
        </div>
      ),
    },
    {
      key: "category",
      label: "Category",
      render: (val, row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="neutral">{val || "general"}</Badge>
          {row.format === "text" && <Badge variant="info">Text</Badge>}
          {row.format === "live" && <Badge variant="brand">Live</Badge>}
        </div>
      ),
    },
    {
      key: "price",
      label: "Price",
      cellClassName: "font-semibold tabular-nums",
      render: (val) => (val > 0 ? formatMoney(val) : "Free"),
    },
    {
      key: "studentCount",
      label: "Students",
      cellClassName: "tabular-nums text-[#524B45]",
      render: (val, row) => `${val} / ${row.maxStudents || 30}`,
    },
    {
      key: "isPublished",
      label: "Status",
      render: (val, row) => (
        <button
          type="button"
          onClick={() => handleTogglePublish(row.id, val)}
          className="hover:opacity-80 transition-opacity"
        >
          <Badge variant={val === false ? "neutral" : "active"}>
            {val === false ? "Draft" : "Published"}
          </Badge>
        </button>
      ),
    },
    {
      key: "actions",
      label: "",
      className: "text-right",
      cellClassName: "text-right",
      render: (_, row) => (
        <div className="inline-flex items-center gap-1.5 flex-wrap justify-end">
          <button type="button" onClick={() => router.push(`/admin/content/${row.id}`)} className="btn-secondary">
            Content
          </button>
          <button type="button" onClick={() => handleOpenModal(row)} className="btn-ghost">
            Edit
          </button>
          <button
            type="button"
            disabled={deletingId === row.id}
            onClick={() => handleDelete(row.id)}
            className="btn-ghost text-[#B91C1C] hover:bg-[#FEF2F2]"
          >
            {deletingId === row.id ? "..." : "Delete"}
          </button>
        </div>
      ),
    },
  ];

  return (
    <Layout
      title="Courses"
      subtitle={`${courses.length} ${courses.length === 1 ? "course" : "courses"} on platform`}
      actions={
        <button type="button" onClick={() => handleOpenModal()} className="btn-primary">
          <Plus className="w-4 h-4" aria-hidden="true" />
          Add course
        </button>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
          ) : (
            <>
              <StatCard label="Total courses" value={courses.length} icon={<BookOpen />} color="brand" />
              <StatCard label="Enrolled seats" value={totalEnrollments} color="emerald" />
              <StatCard label="Avg per course" value={avgEnrollments} color="indigo" />
              <StatCard label="Assigned teachers" value={totalAssignedTeachers} color="amber" />
            </>
          )}
        </div>

        {categoryTabs.length > 2 && (
          <FilterTabs tabs={categoryTabs} active={selectedCategory} onChange={setSelectedCategory} />
        )}

        <SectionCard padded={false}>
          {loading ? (
            <div className="p-5 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} lines={2} />)}
            </div>
          ) : courses.length === 0 ? (
            <EmptyState
              icon={<BookOpen />}
              title="No courses yet"
              description="Add your first course to organize live classes and curriculum."
              action={
                <button type="button" onClick={() => handleOpenModal()} className="btn-primary">
                  Create course
                </button>
              }
            />
          ) : (
            <Table columns={columns} data={filtered} emptyText="No courses in this category." />
          )}
        </SectionCard>
      </div>

      {/* Add/Edit Course Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingId ? "Edit course" : "Add course"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="mc-title" className="block text-sm font-medium text-[#1F1B18] mb-1.5">Title</label>
            <input id="mc-title" type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" required />
          </div>
          <div>
            <label htmlFor="mc-desc" className="block text-sm font-medium text-[#1F1B18] mb-1.5">Description</label>
            <textarea id="mc-desc" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field resize-none" required />
          </div>
          <div>
            <label htmlFor="mc-teacher" className="block text-sm font-medium text-[#1F1B18] mb-1.5">Primary instructor</label>
            <select
              id="mc-teacher"
              value={form.teacherId}
              onChange={(e) => {
                const nextPrimary = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  teacherId: nextPrimary,
                  teacherIds: nextPrimary
                    ? [...new Set([nextPrimary, ...(prev.teacherIds || [])])]
                    : prev.teacherIds || [],
                }));
              }}
              className="input-field"
            >
              <option value="">Unassigned</option>
              {teacherList.map((t) => (
                <option key={t.uid || t.id} value={t.uid || t.id}>
                  {t.name || t.email} ({t.email})
                </option>
              ))}
            </select>
          </div>
          {teacherList.length > 1 && (
            <div>
              <p className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Additional teachers (co-instructors)
              </p>
              <div className="max-h-36 overflow-y-auto rounded-xl border border-[#E6DFD5] bg-[#FAF7F2] p-2 space-y-1">
                {teacherList
                  .filter((t) => (t.uid || t.id) !== form.teacherId)
                  .map((t) => {
                    const tid = t.uid || t.id;
                    const checked = (form.teacherIds || []).includes(tid);
                    return (
                      <label
                        key={tid}
                        className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-white cursor-pointer text-sm text-[#1F1B18]"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            setForm((prev) => {
                              const current = new Set(prev.teacherIds || []);
                              if (e.target.checked) current.add(tid);
                              else current.delete(tid);
                              return { ...prev, teacherIds: [...current] };
                            });
                          }}
                          className="w-4 h-4 accent-[#C2410C]"
                        />
                        <span className="truncate">{t.name || t.email}</span>
                      </label>
                    );
                  })}
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="mc-cat" className="block text-sm font-medium text-[#1F1B18] mb-1.5">Category</label>
              <select id="mc-cat" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
                <option value="programming">Programming</option>
                <option value="mathematics">Mathematics</option>
                <option value="web-development">Web development</option>
                <option value="design">Design</option>
                <option value="language">Language</option>
                <option value="general">General</option>
              </select>
            </div>
            <div>
              <label htmlFor="mc-price" className="block text-sm font-medium text-[#1F1B18] mb-1.5">Price ({currencySymbol})</label>
              <input id="mc-price" type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field" />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="mc-format" className="block text-sm font-medium text-[#1F1B18] mb-1.5">Format</label>
              <select id="mc-format" value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value })} className="input-field">
                <option value="hybrid">Live + self-paced</option>
                <option value="text">Text & reading</option>
                <option value="live">Live classes</option>
              </select>
            </div>
            <div>
              <label htmlFor="mc-level" className="block text-sm font-medium text-[#1F1B18] mb-1.5">Level</label>
              <select id="mc-level" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} className="input-field">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label htmlFor="mc-dur" className="block text-sm font-medium text-[#1F1B18] mb-1.5">Hours</label>
              <input id="mc-dur" type="number" min="0" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="input-field" />
            </div>
            <div>
              <label htmlFor="mc-max" className="block text-sm font-medium text-[#1F1B18] mb-1.5">Max seats</label>
              <input id="mc-max" type="number" min="1" max="120" value={form.maxStudents} onChange={(e) => setForm({ ...form, maxStudents: e.target.value })} className="input-field" />
            </div>
          </div>
          <div>
            <label htmlFor="mc-mods" className="block text-sm font-medium text-[#1F1B18] mb-1.5">Module summary (comma-separated)</label>
            <textarea id="mc-mods" rows={2} value={form.modules} onChange={(e) => setForm({ ...form, modules: e.target.value })} className="input-field resize-none" />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-primary">{editingId ? "Update course" : "Create course"}</button>
          </div>
        </form>
      </Modal>

      {/* Details Modal */}
      <Modal
        isOpen={Boolean(detailsCourse)}
        onClose={() => setDetailsCourse(null)}
        title={detailsCourse?.title || "Course details"}
      >
        {detailsCourse && (
          <div className="space-y-4">
            <p className="text-sm text-[#524B45] leading-relaxed">{detailsCourse.description}</p>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#665E57] mb-2">Teachers</h3>
              {detailsTeachers.length ? (
                <ul className="space-y-1 text-sm text-[#1F1B18]">
                  {detailsTeachers.map((t, i) => (
                    <li key={t?.uid || t?.id || i}>{t?.name || t?.email || "Unknown"}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#665E57]">No teachers assigned</p>
              )}
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#665E57] mb-2">
                Enrolled students ({courseStudents.length})
              </h3>
              {loadingDetails ? (
                <p className="text-xs text-[#665E57]">Loading...</p>
              ) : courseStudents.length === 0 ? (
                <p className="text-xs text-[#665E57]">No students enrolled yet.</p>
              ) : (
                <ul className="space-y-1 text-sm text-[#1F1B18]">
                  {courseStudents.map((s) => (
                    <li key={s.id || s.studentId}>
                      {s.user?.name || s.studentId}
                      {s.user?.email && <span className="text-xs text-[#665E57] ml-2">{s.user.email}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const target = detailsCourse;
                  setDetailsCourse(null);
                  handleOpenModal(target);
                }}
                className="btn-secondary"
              >
                Assign teachers
              </button>
              <button type="button" onClick={() => router.push(`/admin/content/${detailsCourse.id}`)} className="btn-secondary">
                Manage content
              </button>
              <button type="button" onClick={() => setDetailsCourse(null)} className="btn-ghost">Close</button>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
}
