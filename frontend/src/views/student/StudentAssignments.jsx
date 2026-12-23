"use client";

import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  Upload,
  BookOpen,
  MessageSquare,
} from "lucide-react";
import toast from "react-hot-toast";
import Layout from "@/components/Layout";
import { Badge, CardSkeleton, EmptyState, FilterTabs } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import {
  getMyCourses,
  getAssignmentsByCourse,
  getMySubmissions,
  createSubmission,
} from "@/services/api";
import { queryKeys } from "@/lib/queryClient";
import { formatDate } from "@/lib/format";

const CLOUD_NAME = "drzjvnmfk";
const UPLOAD_PRESET = "skillnest_assignments";

export default function StudentAssignments() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [uploading, setUploading] = useState({});
  const [uploadProgress, setUploadProgress] = useState({});

  const coursesQ = useQuery({
    queryKey: queryKeys.myCourses(user?.uid),
    enabled: Boolean(user?.uid),
    queryFn: () => getMyCourses().then((r) => r.data || []),
  });
  const subsQ = useQuery({
    queryKey: queryKeys.mySubmissions(user?.uid),
    enabled: Boolean(user?.uid),
    queryFn: () => getMySubmissions().then((r) => r.data || []),
  });

  const courses = coursesQ.data || [];
  const courseIdsKey = courses.map((c) => c.id).join(",");

  const assignmentsQ = useQuery({
    queryKey: ["student-assignments", user?.uid, courseIdsKey],
    enabled: Boolean(user?.uid) && courses.length > 0,
    queryFn: async () => {
      const results = await Promise.allSettled(
        courses.map((course) =>
          queryClient
            .fetchQuery({
              queryKey: queryKeys.courseAssignments(course.id),
              queryFn: () => getAssignmentsByCourse(course.id).then((res) => res.data || []),
            })
            .then((list) => list.map((a) => ({ ...a, courseName: course.title })))
        )
      );
      return results.filter((r) => r.status === "fulfilled").flatMap((r) => r.value);
    },
  });

  const assignments = assignmentsQ.data || [];
  const submissions = useMemo(() => {
    const map = {};
    (subsQ.data || []).forEach((s) => {
      map[s.assignmentId] = s;
    });
    return map;
  }, [subsQ.data]);
  const loading = coursesQ.isLoading || assignmentsQ.isLoading;

  const handleFileUpload = (assignmentId, file) => {
    if (!file || !user?.uid) return;
    if (submissions[assignmentId]) {
      toast.error("You have already submitted this assignment.");
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please upload a PDF or Word document.");
      return;
    }

    setUploading((prev) => ({ ...prev, [assignmentId]: true }));
    setUploadProgress((prev) => ({ ...prev, [assignmentId]: 0 }));

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);
    formData.append("public_id", `assignments/${assignmentId}/${user.uid}_${Date.now()}`);

    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        setUploadProgress((prev) => ({
          ...prev,
          [assignmentId]: Math.round((e.loaded / e.total) * 100),
        }));
      }
    };

    xhr.onload = async () => {
      if (xhr.status === 200) {
        try {
          const data = JSON.parse(xhr.responseText);
          const savedRes = await createSubmission({
            assignmentId,
            studentId: user.uid,
            fileUrl: data.secure_url,
            fileName: file.name,
            submittedAt: new Date().toISOString(),
          });
          toast.success("Assignment submitted");
          const nextSub = savedRes.data || {
            assignmentId,
            fileName: file.name,
            fileUrl: data.secure_url,
            status: "submitted",
          };
          queryClient.setQueryData(queryKeys.mySubmissions(user.uid), (prev = []) => [
            ...prev.filter((s) => s.assignmentId !== assignmentId),
            nextSub,
          ]);
        } catch (err) {
          toast.error(err.message || "Submission failed");
        }
      } else {
        toast.error("Upload failed. Please try again.");
      }
      setUploading((prev) => ({ ...prev, [assignmentId]: false }));
    };

    xhr.onerror = () => {
      toast.error("Network error while uploading file.");
      setUploading((prev) => ({ ...prev, [assignmentId]: false }));
    };

    xhr.open("POST", `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`);
    xhr.send(formData);
  };

  const pendingCount = assignments.filter((a) => !submissions[a.id]).length;
  const submittedCount = assignments.length - pendingCount;
  const tabs = [
    { id: "all", label: "All", count: assignments.length },
    { id: "pending", label: "Pending", count: pendingCount },
    { id: "submitted", label: "Submitted", count: submittedCount },
  ];

  const filtered = assignments.filter((a) => {
    const done = Boolean(submissions[a.id]);
    if (filter === "pending") return !done;
    if (filter === "submitted") return done;
    return true;
  });

  return (
    <Layout
      title="Assignments"
      subtitle="Upload homework and review teacher feedback"
    >
      <div className="mb-5">
        <FilterTabs tabs={tabs} active={filter} onChange={setFilter} />
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} lines={3} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            icon={<ClipboardList />}
            title="No assignments here"
            description={
              filter === "all"
                ? "Assignments from your enrolled courses will appear here."
                : `No ${filter} assignments right now.`
            }
          />
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((assignment) => {
            const sub = submissions[assignment.id];
            const isUploading = uploading[assignment.id];
            const pct = uploadProgress[assignment.id] || 0;

            return (
              <article key={assignment.id} className="surface-card p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                  <div>
                    <h2 className="text-base font-semibold text-[#1F1B18]">{assignment.title}</h2>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#665E57] mt-1">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        {assignment.courseName}
                      </span>
                      {assignment.dueDate && (
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          Due {formatDate(assignment.dueDate)}
                        </span>
                      )}
                    </div>
                  </div>
                  <Badge variant={sub ? sub.status || "submitted" : "warning"}>
                    {sub ? sub.status || "Submitted" : "Pending"}
                  </Badge>
                </div>

                {assignment.description && (
                  <p className="text-sm text-[#524B45] leading-relaxed mb-4">
                    {assignment.description}
                  </p>
                )}

                {sub ? (
                  <div className="space-y-3">
                    <div className="rounded-xl bg-[#EAF4EC] border border-[#BBF7D0] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 text-sm text-[#166534] font-medium min-w-0">
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{sub.fileName || "Submission uploaded"}</span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        {sub.grade != null && (
                          <span className="text-xs font-semibold text-[#166534] tabular-nums">
                            Score: {sub.grade}
                          </span>
                        )}
                        {sub.fileUrl && (
                          <a
                            href={sub.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#166534] hover:underline"
                          >
                            View file
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>

                    {sub.feedback && (
                      <div className="rounded-xl bg-[#FAF7F2] border border-[#E6DFD5] px-4 py-3">
                        <div className="text-xs font-semibold text-[#524B45] flex items-center gap-1.5 mb-1">
                          <MessageSquare className="w-3.5 h-3.5 text-[#C2410C]" aria-hidden="true" />
                          Teacher feedback
                        </div>
                        <p className="text-sm text-[#1F1B18] whitespace-pre-wrap">{sub.feedback}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl bg-[#FAF7F2] border border-[#E6DFD5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs text-[#665E57]">
                      Accepted formats: PDF, DOC, DOCX. Submissions are delivered to your teacher.
                    </div>
                    <label
                      className={`btn-primary cursor-pointer shrink-0 ${isUploading ? "opacity-60 pointer-events-none" : ""}`}
                    >
                      <Upload className="w-4 h-4" aria-hidden="true" />
                      <span>{isUploading ? `Uploading ${pct}%` : "Upload file"}</span>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        disabled={isUploading}
                        onChange={(e) => handleFileUpload(assignment.id, e.target.files?.[0])}
                        className="sr-only"
                      />
                    </label>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </Layout>
  );
}
