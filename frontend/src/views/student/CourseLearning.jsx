"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { getCourseProgress, markLessonComplete } from "@/services/api";
import { queryKeys, STALE } from "@/lib/queryClient";
import { fetchCourseOutline } from "@/lib/queries";
import Layout from "@/components/Layout";
import ModuleSidebar from "@/components/ModuleSidebar";
import LessonViewer from "@/components/LessonViewer";
import ProgressBar from "@/components/ProgressBar";
import { EmptyState, Spinner } from "@/components/ui";

const CourseLearning = () => {
  const { user, profile } = useAuth();
  const canViewTeacherNotes = ["teacher", "admin"].includes(
    String(profile?.role || "").toLowerCase()
  );
  const { courseId } = useParams();
  const queryClient = useQueryClient();
  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [markingComplete, setMarkingComplete] = useState(false);

  const outlineQ = useQuery({
    queryKey: queryKeys.courseOutline(courseId),
    enabled: Boolean(courseId),
    staleTime: STALE.CATALOG,
    queryFn: () => fetchCourseOutline(courseId),
  });

  const course = outlineQ.data?.course || null;
  const modules = outlineQ.data?.modules || [];
  const lessonsByModule = outlineQ.data?.lessonsByModule || {};
  const totalLessons = outlineQ.data?.totalLessons || 0;

  const progressQ = useQuery({
    queryKey: ["course-progress", user?.uid, courseId],
    enabled: Boolean(user?.uid && courseId) && outlineQ.isSuccess,
    queryFn: async () => {
      const res = await getCourseProgress(user.uid, courseId, totalLessons);
      return {
        completedLessonIds: Array.isArray(res.data?.completedLessonIds)
          ? res.data.completedLessonIds
          : [],
        progressPercentage: Number(res.data?.progressPercentage || 0),
      };
    },
  });

  const completedLessonIds = progressQ.data?.completedLessonIds || [];
  const progress = progressQ.data?.progressPercentage || 0;
  const loading = outlineQ.isLoading;

  useEffect(() => {
    setSelectedModule(null);
    setSelectedLesson(null);
  }, [courseId]);

  useEffect(() => {
    if (modules.length > 0 && !selectedModule) {
      setSelectedModule(modules[0]);
    }
    if (!selectedLesson) {
      const firstLesson = modules.flatMap((m) => lessonsByModule[m.id] || [])[0];
      if (firstLesson) setSelectedLesson(firstLesson);
    }
  }, [modules, lessonsByModule, selectedModule, selectedLesson]);

  const handleLessonComplete = async () => {
    if (!selectedLesson || !user?.uid || markingComplete) return;
    const lessonId = selectedLesson.id;
    try {
      setMarkingComplete(true);
      await markLessonComplete(user.uid, courseId, lessonId);
      const nextCompleted = completedLessonIds.includes(lessonId)
        ? completedLessonIds
        : [...completedLessonIds, lessonId];
      const nextPct = totalLessons > 0 ? Math.min(100, (nextCompleted.length / totalLessons) * 100) : 0;
      queryClient.setQueryData(["course-progress", user.uid, courseId], {
        completedLessonIds: nextCompleted,
        progressPercentage: nextPct,
      });
      queryClient.invalidateQueries({ queryKey: ["course-progress-map", user.uid] });
      toast.success("Lesson marked complete");
    } catch (error) {
      toast.error(error.message || "Failed to mark lesson complete");
    } finally {
      setMarkingComplete(false);
    }
  };

  if (loading) {
    return (
      <Layout title="Course player">
        <div className="flex items-center justify-center py-24">
          <Spinner size="lg" />
        </div>
      </Layout>
    );
  }

  const orderedLessons = modules.flatMap((m) => lessonsByModule[m.id] || []);
  const currentIdx = selectedLesson ? orderedLessons.findIndex((l) => l.id === selectedLesson.id) : -1;
  const prevLesson = currentIdx > 0 ? orderedLessons[currentIdx - 1] : null;
  const nextLesson = currentIdx >= 0 && currentIdx < orderedLessons.length - 1 ? orderedLessons[currentIdx + 1] : null;

  const handleSelectLessonAndModule = (lesson) => {
    setSelectedLesson(lesson);
    const parentMod = modules.find((m) => (lessonsByModule[m.id] || []).some((l) => l.id === lesson.id));
    if (parentMod) setSelectedModule(parentMod);
  };

  return (
    <Layout
      title={course?.title || "Course"}
      subtitle={course?.description}
    >
      <div className="surface-card overflow-hidden flex flex-col lg:flex-row min-h-[620px]">
        <ModuleSidebar
          modules={modules}
          lessonsByModule={lessonsByModule}
          selectedModule={selectedModule}
          selectedLesson={selectedLesson}
          completedLessonIds={completedLessonIds}
          onSelectModule={setSelectedModule}
          onSelectLesson={handleSelectLessonAndModule}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <div className="px-5 sm:px-6 py-4 border-b border-[#EFE9E0] bg-[#FAF7F2]">
            <div className="flex items-center justify-between gap-2 text-xs mb-2">
              <span className="font-medium text-[#524B45]">
                Overall progress ({completedLessonIds.length} of {totalLessons} lessons)
              </span>
              <span className="font-semibold text-[#9A3412] tabular-nums">
                {Math.round(progress)}%
              </span>
            </div>
            <ProgressBar progress={progress} color={progress >= 100 ? "success" : "brand"} />
          </div>

          <div className="flex-1 p-4 sm:p-7 overflow-y-auto">
            {selectedLesson ? (
              <LessonViewer
                key={selectedLesson.id}
                lesson={selectedLesson}
                isCompleted={completedLessonIds.includes(selectedLesson.id)}
                completing={markingComplete}
                onComplete={handleLessonComplete}
                prevLesson={prevLesson}
                nextLesson={nextLesson}
                onSelectLesson={handleSelectLessonAndModule}
                canViewTeacherNotes={canViewTeacherNotes}
              />
            ) : (
              <EmptyState
                icon={<BookOpen />}
                title="Select a lesson"
                description="Choose a module and lesson from the outline to start learning."
              />
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CourseLearning;
