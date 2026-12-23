"use client";

import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Clock, Search, User, Users, Video, Check } from "lucide-react";
import toast from "react-hot-toast";
import Layout from "@/components/Layout";
import { Badge, CardSkeleton, EmptyState, Modal, FilterTabs } from "@/components/ui";
import { getAllCourses, createEnrollmentRequest } from "@/services/api";
import { usePlatformConfig } from "@/context/PlatformConfigContext";
import { queryKeys, STALE } from "@/lib/queryClient";

export default function BrowseCourses() {
  const queryClient = useQueryClient();
  const { formatMoney } = usePlatformConfig();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState(null);
  const [requestingCourse, setRequestingCourse] = useState(null);
  const [requestMessage, setRequestMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { data: courses = [], isLoading: loading } = useQuery({
    queryKey: queryKeys.courses,
    queryFn: () => getAllCourses().then((r) => r.data || []),
    staleTime: STALE.CATALOG,
  });

  const categories = useMemo(() => {
    const counts = { all: courses.length };
    courses.forEach((c) => {
      const key = (c.category || "general").toLowerCase();
      counts[key] = (counts[key] || 0) + 1;
    });
    return Object.entries(counts).map(([id, count]) => ({
      id,
      label: id === "all" ? "All" : id,
      count,
    }));
  }, [courses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      const matchesCat = category === "all" || (c.category || "general").toLowerCase() === category;
      const matchesQuery =
        !q ||
        c.title?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q) ||
        c.teacherName?.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [courses, search, category]);

  const handleRequestEnrollment = async (e) => {
    e.preventDefault();
    if (!requestingCourse) return;
    setSubmitting(true);
    try {
      await createEnrollmentRequest({
        courseId: requestingCourse.id,
        message: requestMessage.trim(),
      });
      toast.success("Enrollment request sent");
      queryClient.invalidateQueries({ queryKey: queryKeys.enrollmentRequests });
      setRequestingCourse(null);
      setRequestMessage("");
    } catch (err) {
      toast.error(err.message || "Failed to submit request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout
      title="Browse courses"
      subtitle={`${filtered.length} ${filtered.length === 1 ? "course" : "courses"} available`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <div className="relative w-full md:max-w-sm">
          <Search
            className="w-4 h-4 text-[#665E57] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, topic, or teacher..."
            className="input-field pl-10"
          />
        </div>
        {categories.length > 2 && (
          <FilterTabs tabs={categories} active={category} onChange={setCategory} />
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            icon={<BookOpen />}
            title="No courses found"
            description={
              search ? "Try clearing your search or choosing another category." : "New courses will appear here once published."
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((course) => (
            <article key={course.id} className="surface-card flex flex-col overflow-hidden hover:border-[#C9BFB0] transition-colors">
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <span className="w-10 h-10 rounded-xl bg-[#FFF0E5] text-[#C2410C] border border-[#F5D6BE] flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    {course.format === "text" && <Badge variant="info">Text course</Badge>}
                    {course.category && <Badge variant="neutral">{course.category}</Badge>}
                    {course.level && <Badge variant="brand">{course.level}</Badge>}
                  </div>
                </div>

                <h2 className="text-[15.5px] font-semibold text-[#1F1B18] leading-snug line-clamp-2">
                  {course.title}
                </h2>
                {course.teacherName && (
                  <p className="text-xs text-[#665E57] mt-1 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{course.teacherName}</span>
                  </p>
                )}

                <p className="text-sm text-[#524B45] leading-relaxed mt-3 line-clamp-2 flex-1">
                  {course.description || "Structured live classes and self-paced modules."}
                </p>

                <div className="flex items-center justify-between gap-2 pt-4 mt-4 border-t border-[#EFE9E0] text-xs text-[#665E57]">
                  <div className="flex items-center gap-3 tabular-nums">
                    {course.duration > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {course.duration}h
                      </span>
                    )}
                    {course.totalClasses > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Video className="w-3.5 h-3.5" aria-hidden="true" />
                        {course.totalClasses} classes
                      </span>
                    )}
                  </div>
                  <span className="text-sm font-semibold text-[#1F1B18] tabular-nums">
                    {course.price > 0 ? formatMoney(course.price) : "Free"}
                  </span>
                </div>
              </div>

              <div className="px-5 py-3.5 bg-[#FAF7F2] border-t border-[#EFE9E0] flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(course)}
                  className="btn-secondary flex-1 justify-center"
                >
                  Details
                </button>
                <button
                  type="button"
                  onClick={() => setRequestingCourse(course)}
                  className="btn-primary flex-1 justify-center"
                >
                  Request seat
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Course Details Modal */}
      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title || "Course details"}
        subtitle={selected?.teacherName ? `Instructor: ${selected.teacherName}` : undefined}
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {selected.category && <Badge variant="neutral">{selected.category}</Badge>}
              {selected.level && <Badge variant="brand">{selected.level}</Badge>}
            </div>

            <p className="text-sm text-[#524B45] leading-relaxed">
              {selected.description || "No description provided."}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE9E0] p-3">
                <div className="text-[11px] text-[#665E57]">Price</div>
                <div className="text-sm font-semibold text-[#1F1B18] tabular-nums mt-0.5">
                  {selected.price > 0 ? formatMoney(selected.price) : "Free"}
                </div>
              </div>
              {selected.duration > 0 && (
                <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE9E0] p-3">
                  <div className="text-[11px] text-[#665E57]">Duration</div>
                  <div className="text-sm font-semibold text-[#1F1B18] tabular-nums mt-0.5">
                    {selected.duration} hrs
                  </div>
                </div>
              )}
              {selected.totalClasses > 0 && (
                <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE9E0] p-3">
                  <div className="text-[11px] text-[#665E57]">Classes</div>
                  <div className="text-sm font-semibold text-[#1F1B18] tabular-nums mt-0.5">
                    {selected.totalClasses}
                  </div>
                </div>
              )}
              {selected.maxStudents > 0 && (
                <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE9E0] p-3">
                  <div className="text-[11px] text-[#665E57] flex items-center gap-1">
                    <Users className="w-3 h-3" aria-hidden="true" />
                    Capacity
                  </div>
                  <div className="text-sm font-semibold text-[#1F1B18] tabular-nums mt-0.5">
                    {selected.maxStudents}
                  </div>
                </div>
              )}
            </div>

            {selected.modules && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#665E57] mb-2.5">
                  Modules covered
                </h3>
                <ul className="space-y-2">
                  {(typeof selected.modules === "string"
                    ? selected.modules.split(",")
                    : selected.modules
                  )
                    .map((m) => String(m).trim())
                    .filter(Boolean)
                    .map((mod, idx) => (
                      <li
                        key={idx}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-[#FAF7F2] border border-[#EFE9E0] text-sm text-[#1F1B18]"
                      >
                        <Check className="w-4 h-4 text-[#166534] shrink-0" aria-hidden="true" />
                        <span>{mod}</span>
                      </li>
                    ))}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button type="button" onClick={() => setSelected(null)} className="btn-ghost">
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const course = selected;
                  setSelected(null);
                  setRequestingCourse(course);
                }}
                className="btn-primary"
              >
                Request enrollment
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Request Enrollment Modal */}
      <Modal
        isOpen={Boolean(requestingCourse)}
        onClose={() => {
          setRequestingCourse(null);
          setRequestMessage("");
        }}
        title="Request enrollment"
        subtitle={requestingCourse?.title}
      >
        <form onSubmit={handleRequestEnrollment} className="space-y-4">
          <p className="text-sm text-[#524B45]">
            Send a request to the admin team. You can optionally add a note about your schedule or goals.
          </p>
          <div>
            <label htmlFor="enroll-note" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Note (optional)
            </label>
            <textarea
              id="enroll-note"
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
              placeholder="Preferred days, time zone, or questions..."
              rows={4}
              className="input-field resize-none"
            />
          </div>
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setRequestingCourse(null);
                setRequestMessage("");
              }}
              className="btn-ghost"
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? "Sending..." : "Send request"}
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
