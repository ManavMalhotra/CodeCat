"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Check, Headphones, User, Clock, Video, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import Layout from "@/components/Layout";
import ProgressBar from "@/components/ProgressBar";
import { Badge, CardSkeleton, EmptyState, Modal } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { usePlatformConfig } from "@/context/PlatformConfigContext";
import { getMyCourses, createSupportTicket } from "@/services/api";
import { queryKeys } from "@/lib/queryClient";
import { fetchCourseProgressMap } from "@/lib/queries";

export default function MyCoursesPage() {
  const { user } = useAuth();
  const { formatMoney } = usePlatformConfig();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showCourseDetail, setShowCourseDetail] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [ticketForm, setTicketForm] = useState({ subject: "", message: "" });
  const [submittingTicket, setSubmittingTicket] = useState(false);

  const coursesQ = useQuery({
    queryKey: queryKeys.myCourses(user?.uid),
    enabled: Boolean(user?.uid),
    queryFn: () => getMyCourses().then((r) => r.data || []),
  });
  const courses = coursesQ.data || [];
  const courseIdsKey = courses.map((c) => c.id).join(",");

  const progressQ = useQuery({
    queryKey: queryKeys.courseProgressMap(user?.uid, courseIdsKey),
    enabled: Boolean(user?.uid) && courses.length > 0,
    queryFn: () => fetchCourseProgressMap(queryClient, user.uid, courses),
  });
  const progressMap = progressQ.data || {};
  const loading = coursesQ.isLoading;

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    if (!ticketForm.subject.trim() || !ticketForm.message.trim()) {
      toast.error("Please fill in both subject and message");
      return;
    }
    setSubmittingTicket(true);
    try {
      await createSupportTicket({
        subject: ticketForm.subject.trim(),
        message: ticketForm.message.trim(),
        courseId: selectedCourse?.id,
      });
      toast.success("Support ticket submitted");
      setTicketForm({ subject: "", message: "" });
      setShowTicketModal(false);
    } catch (err) {
      toast.error(err.message || "Failed to submit ticket");
    } finally {
      setSubmittingTicket(false);
    }
  };

  return (
    <Layout
      title="My courses"
      subtitle={`${courses.length} enrolled ${courses.length === 1 ? "course" : "courses"}`}
      actions={
        <Link href="/student/courses" className="btn-secondary">
          Browse more courses
        </Link>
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
            title="No enrolled courses yet"
            description="Browse the catalog and request enrollment to begin learning."
            action={
              <Link href="/student/courses" className="btn-primary">
                Browse courses
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map((course) => {
            const p = progressMap[course.id];
            const pct = Math.round(p?.progressPercentage || 0);
            return (
              <article key={course.id} className="surface-card flex flex-col overflow-hidden">
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="w-10 h-10 rounded-xl bg-[#EAF4EC] text-[#166534] border border-[#BBF7D0] flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      {course.format === "text" && <Badge variant="info">Text course</Badge>}
                      <Badge variant={pct >= 100 ? "completed" : "active"}>
                        {pct >= 100 ? "Completed" : "Enrolled"}
                      </Badge>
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
                    {course.description || "Open course to view lessons and assignments."}
                  </p>

                  <div className="mt-4 pt-4 border-t border-[#EFE9E0]">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-[#665E57]">
                        {p?.totalLessons
                          ? `${p.completedLessons} of ${p.totalLessons} lessons`
                          : "Progress"}
                      </span>
                      <span className="font-semibold text-[#1F1B18] tabular-nums">{pct}%</span>
                    </div>
                    <ProgressBar progress={pct} label={`${course.title} progress`} />
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-[#FAF7F2] border-t border-[#EFE9E0] flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => router.push(`/course-learning/${course.id}`)}
                    className="btn-primary flex-1 justify-center"
                  >
                    {pct >= 100 ? "Review" : "Continue"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCourse(course);
                      setShowCourseDetail(true);
                    }}
                    className="btn-secondary justify-center"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    aria-label={`Get help with ${course.title}`}
                    onClick={() => {
                      setSelectedCourse(course);
                      setShowTicketModal(true);
                    }}
                    className="w-10 h-10 rounded-xl border border-[#D9CFC2] bg-white hover:bg-[#FAF7F2] text-[#524B45] inline-flex items-center justify-center shrink-0"
                  >
                    <Headphones className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Course Detail Modal */}
      <Modal
        isOpen={showCourseDetail}
        onClose={() => setShowCourseDetail(false)}
        title={selectedCourse?.title || "Course details"}
        subtitle={selectedCourse?.teacherName ? `Instructor: ${selectedCourse.teacherName}` : undefined}
      >
        {selectedCourse && (
          <div className="space-y-5">
            <Badge variant="success">Enrolled</Badge>
            <p className="text-sm text-[#524B45] leading-relaxed">
              {selectedCourse.description || "No description provided."}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE9E0] p-3">
                <div className="text-[11px] text-[#665E57]">Price</div>
                <div className="text-sm font-semibold text-[#1F1B18] tabular-nums mt-0.5">
                  {selectedCourse.price > 0 ? formatMoney(selectedCourse.price) : "Free"}
                </div>
              </div>
              {selectedCourse.duration > 0 && (
                <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE9E0] p-3">
                  <div className="text-[11px] text-[#665E57] flex items-center gap-1">
                    <Clock className="w-3 h-3" aria-hidden="true" /> Duration
                  </div>
                  <div className="text-sm font-semibold text-[#1F1B18] tabular-nums mt-0.5">
                    {selectedCourse.duration} hrs
                  </div>
                </div>
              )}
              {selectedCourse.totalClasses > 0 && (
                <div className="rounded-xl bg-[#FAF7F2] border border-[#EFE9E0] p-3">
                  <div className="text-[11px] text-[#665E57] flex items-center gap-1">
                    <Video className="w-3 h-3" aria-hidden="true" /> Classes
                  </div>
                  <div className="text-sm font-semibold text-[#1F1B18] tabular-nums mt-0.5">
                    {selectedCourse.totalClasses}
                  </div>
                </div>
              )}
            </div>

            {selectedCourse.modules && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#665E57] mb-2.5">
                  Course modules
                </h3>
                <ul className="space-y-2">
                  {(typeof selectedCourse.modules === "string"
                    ? selectedCourse.modules.split(",")
                    : selectedCourse.modules
                  )
                    .map((m) => String(m).trim())
                    .filter(Boolean)
                    .map((mod, idx) => (
                      <li
                        key={idx}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-[#EAF4EC] border border-[#BBF7D0] text-sm text-[#166534]"
                      >
                        <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{mod}</span>
                      </li>
                    ))}
                </ul>
              </div>
            )}

            <div className="flex justify-end gap-2.5 pt-2">
              <button type="button" onClick={() => setShowCourseDetail(false)} className="btn-ghost">
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = selectedCourse.id;
                  setShowCourseDetail(false);
                  router.push(`/course-learning/${id}`);
                }}
                className="btn-primary"
              >
                Continue learning
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Support Ticket Modal */}
      <Modal
        isOpen={showTicketModal}
        onClose={() => {
          setShowTicketModal(false);
          setTicketForm({ subject: "", message: "" });
        }}
        title="Ask for help"
        subtitle={selectedCourse?.title}
      >
        <form onSubmit={handleSubmitTicket} className="space-y-4">
          <div>
            <label htmlFor="ticket-subject" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Subject
            </label>
            <input
              id="ticket-subject"
              type="text"
              value={ticketForm.subject}
              onChange={(e) => setTicketForm((s) => ({ ...s, subject: e.target.value }))}
              placeholder="e.g., Need help with Module 2 video"
              className="input-field"
              required
            />
          </div>
          <div>
            <label htmlFor="ticket-message" className="block text-sm font-medium text-[#1F1B18] mb-1.5">
              Message
            </label>
            <textarea
              id="ticket-message"
              value={ticketForm.message}
              onChange={(e) => setTicketForm((s) => ({ ...s, message: e.target.value }))}
              placeholder="Describe the issue..."
              rows={4}
              className="input-field resize-none"
              required
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setShowTicketModal(false);
                setTicketForm({ subject: "", message: "" });
              }}
              className="btn-ghost"
            >
              Cancel
            </button>
            <button type="submit" disabled={submittingTicket} className="btn-primary">
              {submittingTicket ? "Submitting..." : "Submit ticket"}
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
