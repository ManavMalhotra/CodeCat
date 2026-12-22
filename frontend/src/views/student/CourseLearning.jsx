"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { useParams } from "next/navigation";
import {
  getModulesByCourse,
  getLessonsByModule,
  getCourseProgress,
  getProgressByLesson,
  markLessonComplete,
  getCourseById,
} from "../../services/api";
import Layout from "../../components/Layout";
import ModuleSidebar from "../../components/ModuleSidebar";
import LessonViewer from "../../components/LessonViewer";
import ProgressBar from "../../components/ProgressBar";
import toast from "react-hot-toast";

const CourseLearning = () => {
  const { user } = useAuth();
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [totalLessons, setTotalLessons] = useState(0);
  const [completedLessonIds, setCompletedLessonIds] = useState([]);
  const [progress, setProgress] = useState(0);
  const [markingComplete, setMarkingComplete] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadCourseData = useCallback(async () => {
    try {
      setLoading(true);
      const [courseRes, modulesRes] = await Promise.all([
        getCourseById(courseId),
        getModulesByCourse(courseId),
      ]);
      setCourse(courseRes.data);

      const modulesList = modulesRes.data || [];
      setModules(modulesList);

      if (modulesList.length > 0) {
        setSelectedModule(modulesList[0]);
      }

      const lessonLists = await Promise.all(
        modulesList.map((m) =>
          getLessonsByModule(m.id)
            .then((r) => r.data || [])
            .catch(() => [])
        )
      );
      const allLessons = lessonLists.flat();
      const count = allLessons.length;
      setTotalLessons(count);

      if (user) {
        const progressRes = await getCourseProgress(user.uid, courseId, count);
        const ids = progressRes.data?.completedLessonIds;
        if (Array.isArray(ids)) {
          setCompletedLessonIds(ids);
        }
        setProgress(progressRes.data?.progressPercentage || 0);
      }
    } catch (error) {
      toast.error("Failed to load course: " + error.message);
    } finally {
      setLoading(false);
    }
  }, [courseId, user]);

  useEffect(() => {
    loadCourseData();
  }, [loadCourseData]);

  // Fallback sync when switching lessons (handles backends without completedLessonIds)
  useEffect(() => {
    if (!user || !selectedLesson) return;
    let cancelled = false;
    getProgressByLesson(user.uid, selectedLesson.id)
      .then((res) => {
        if (cancelled) return;
        const done = Boolean(res.data?.completed);
        setCompletedLessonIds((prev) => {
          if (done && !prev.includes(selectedLesson.id)) {
            return [...prev, selectedLesson.id];
          }
          if (!done && prev.includes(selectedLesson.id)) {
            return prev.filter((id) => id !== selectedLesson.id);
          }
          return prev;
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user, selectedLesson]);

  const handleLessonComplete = async () => {
    if (!selectedLesson || !user || markingComplete) return;
    const lessonId = selectedLesson.id;

    try {
      setMarkingComplete(true);
      await markLessonComplete(user.uid, courseId, lessonId);

      setCompletedLessonIds((prev) =>
        prev.includes(lessonId) ? prev : [...prev, lessonId]
      );

      const progressRes = await getCourseProgress(
        user.uid,
        courseId,
        totalLessons
      );
      if (Array.isArray(progressRes.data?.completedLessonIds)) {
        setCompletedLessonIds(progressRes.data.completedLessonIds);
      }
      setProgress(progressRes.data?.progressPercentage || 0);
      toast.success("Lesson marked as completed!");
    } catch (error) {
      toast.error("Failed to mark lesson complete: " + error.message);
    } finally {
      setMarkingComplete(false);
    }
  };

  if (loading) {
    return (
      <Layout title="Course Content">
        <div className="flex justify-center items-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-brand-600 border-t-transparent"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title={course?.title || "Course Content"}>
      <div className="flex h-screen bg-light-bg dark:bg-surface">
        {/* Sidebar */}
        <ModuleSidebar
          modules={modules}
          selectedModule={selectedModule}
          onSelectModule={setSelectedModule}
          onSelectLesson={setSelectedLesson}
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-white dark:bg-surface-card shadow-sm border-b border-light-border dark:border-surface-border">
            <div className="p-6">
              <h1 className="text-3xl font-bold text-light-text dark:text-white">
                {course?.title}
              </h1>
              <p className="text-light-text-secondary dark:text-slate-400 mt-2">
                {course?.description}
              </p>

              {/* Progress Bar */}
              <div className="mt-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold text-light-text-secondary dark:text-slate-400">
                    Overall Progress ({completedLessonIds.length}/{totalLessons} lessons)
                  </span>
                  <span className="text-sm font-bold text-brand-700">
                    {progress.toFixed(1)}%
                  </span>
                </div>
                <ProgressBar progress={progress} />
              </div>
            </div>
          </div>

          {/* Lesson Viewer */}
          <div className="flex-1 overflow-y-auto p-6">
            {selectedLesson ? (
              <LessonViewer
                key={selectedLesson.id}
                lesson={selectedLesson}
                isCompleted={completedLessonIds.includes(selectedLesson.id)}
                completing={markingComplete}
                onComplete={handleLessonComplete}
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center text-light-text-secondary">
                  <p className="text-light-text-secondary text-lg">
                    Select a lesson to start learning
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CourseLearning;
