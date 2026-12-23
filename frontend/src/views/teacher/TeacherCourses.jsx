"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Plus, Users, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import Layout from "@/components/Layout";
import { Badge, CardSkeleton, EmptyState, Modal } from "@/components/ui";
import { getAllCourses, createCourse } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { usePlatformConfig } from "@/context/PlatformConfigContext";
import { queryKeys, STALE } from "@/lib/queryClient";

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "programming",
  level: "beginner",
  format: "hybrid",
  price: "",
  maxStudents: 30,
};

export default function TeacherCourses() {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const { formatMoney, currencySymbol } = usePlatformConfig();
  const router = useRouter();

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const coursesQ = useQuery({
    queryKey: queryKeys.courses,
    enabled: Boolean(profile?.id),
    staleTime: STALE.CATALOG,
    queryFn: () => getAllCourses().then((r) => r.data || []),
  });

  const courses = useMemo(
    () =>
      (coursesQ.data || []).filter(
        (c) => c.teacherId === profile?.id || (c.teacherIds || []).includes(profile?.id)
      ),
    [coursesQ.data, profile?.id]
  );
  const loading = coursesQ.isLoading;
  const fetchCourses = () => queryClient.invalidateQueries({ queryKey: queryKeys.courses });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || form.price === "") {
      toast.error("Title and price are required.");
      return;
    }
    setSaving(true);
    try {
      await createCourse({
        id: `course_${Date.now()}`,
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        level: form.level,
        format: form.format,
        price: parseFloat(form.price) || 0,
        teacherId: profile?.id,
        teacherName: profile?.name,
        maxStudents: Math.min(Math.max(parseInt(form.maxStudents, 10) || 30, 1), 120),
        createdAt: Date.now(),
      });
      toast.success("Course created");
      setShowModal(false);
      setForm(EMPTY_FORM);
      await fetchCourses();
    } catch (err) {
      toast.error(err.message || "Failed to create course");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout
      title="My courses"
      subtitle={`${courses.length} ${courses.length === 1 ? "course" : "courses"} assigned`}
      actions={
        <button type="button" onClick={() => setShowModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" aria-hidden="true" />
          New course
        </button>
      }
    >
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : courses.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            icon={<BookOpen />}
            title="No courses yet"
            description="Create your first course to add modules, lessons, and assignments."
            action={
              <button type="button" onClick={() => setShowModal(true)} className="btn-primary">
                Create first course
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map((course) => (
            <article key={course.id} className="surface-card flex flex-col overflow-hidden">
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="w-10 h-10 rounded-xl bg-[#FFF0E5] text-[#C2410C] border border-[#F5D6BE] flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="flex items-center gap-1.5">
                    {course.format === "text" && <Badge variant="info">Text</Badge>}
                    <Badge variant={course.isPublished === false ? "neutral" : "active"}>
                      {course.isPublished === false ? "Draft" : "Active"}
                    </Badge>
                  </div>
                </div>

                <h2 className="text-[15.5px] font-semibold text-[#1F1B18] leading-snug line-clamp-2">
                  {course.title}
                </h2>
                <p className="text-sm text-[#524B45] leading-relaxed mt-2 line-clamp-2 flex-1">
                  {course.description || "No description provided."}
                </p>

                <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#EFE9E0] text-xs text-[#665E57]">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Users className="w-3.5 h-3.5" aria-hidden="true" />
                    Max {course.maxStudents || 30}
                  </span>
                  <span className="text-sm font-semibold text-[#1F1B18] tabular-nums">
                    {course.price > 0 ? formatMoney(course.price) : "Free"}
                  </span>
                </div>
              </div>

              <div className="px-5 py-3.5 bg-[#FAF7F2] border-t border-[#EFE9E0]">
                <button
                  type="button"
                  onClick={() => router.push(`/teacher/content/${course.id}`)}
                  className="btn-secondary w-full justify-center"
                >
                  Manage content
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setForm(EMPTY_FORM);
        }}
        title="Create new course"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label htmlFor="tc-title" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Course title
            </label>
            <input
              id="tc-title"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g., Python Foundations"
              className="input-field"
              required
            />
          </div>
          <div>
            <label htmlFor="tc-desc" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Description
            </label>
            <textarea
              id="tc-desc"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="What will students build and learn?"
              rows={3}
              className="input-field resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="tc-cat" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Category
              </label>
              <select id="tc-cat" name="category" value={form.category} onChange={handleChange} className="input-field">
                <option value="programming">Programming</option>
                <option value="mathematics">Mathematics</option>
                <option value="web-development">Web development</option>
                <option value="ai">AI & logic</option>
                <option value="general">General</option>
              </select>
            </div>
            <div>
              <label htmlFor="tc-level" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Level
              </label>
              <select id="tc-level" name="level" value={form.level} onChange={handleChange} className="input-field">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="tc-format" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Course format
            </label>
            <select id="tc-format" name="format" value={form.format} onChange={handleChange} className="input-field">
              <option value="hybrid">Live + self-paced (videos, PDFs, text)</option>
              <option value="text">Text-based reading course</option>
              <option value="live">Live classes only</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="tc-price" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Price ({currencySymbol})
              </label>
              <input
                id="tc-price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                placeholder="0"
                className="input-field"
                required
              />
            </div>
            <div>
              <label htmlFor="tc-max" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
                Max students
              </label>
              <input
                id="tc-max"
                name="maxStudents"
                type="number"
                min="1"
                max="120"
                value={form.maxStudents}
                onChange={handleChange}
                className="input-field"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setShowModal(false);
                setForm(EMPTY_FORM);
              }}
              className="btn-ghost"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Creating..." : "Create course"}
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
