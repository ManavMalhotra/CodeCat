import {
  getCourseById,
  getCourseProgress,
  getLessonsByModule,
  getModulesByCourse,
} from "@/services/api";
import { queryKeys, STALE } from "@/lib/queryClient";

// Shared across StudentDashboard, MyCoursesPage, ProgressDashboard, and CourseLearning
// so navigating between them reuses the exact same cached outline and lesson counts.
export async function fetchCourseOutline(courseId) {
  const [courseRes, modulesRes] = await Promise.all([
    getCourseById(courseId),
    getModulesByCourse(courseId),
  ]);
  const modules = modulesRes.data || [];
  const lessonEntries = await Promise.all(
    modules.map((m) =>
      getLessonsByModule(m.id)
        .then((r) => [m.id, r.data || []])
        .catch(() => [m.id, []])
    )
  );
  const lessonsByModule = Object.fromEntries(lessonEntries);
  const allLessons = lessonEntries.flatMap(([, list]) => list);
  return {
    course: courseRes.data || null,
    modules,
    lessonsByModule,
    totalLessons: allLessons.length,
  };
}

export async function fetchCourseProgressMap(queryClient, uid, courses) {
  if (!uid || !courses?.length) return {};
  const results = await Promise.allSettled(
    courses.map(async (c) => {
      const outline = await queryClient.fetchQuery({
        queryKey: queryKeys.courseOutline(c.id),
        queryFn: () => fetchCourseOutline(c.id),
        staleTime: STALE.CATALOG,
      });
      const totalLessons = outline.totalLessons;
      const pRes = await getCourseProgress(uid, c.id, totalLessons);
      return [
        c.id,
        {
          totalLessons,
          completedLessons: pRes.data?.completedLessons || 0,
          progressPercentage: Number(pRes.data?.progressPercentage || 0),
          completedLessonIds: Array.isArray(pRes.data?.completedLessonIds)
            ? pRes.data.completedLessonIds
            : [],
        },
      ];
    })
  );
  const map = {};
  results.forEach((r) => {
    if (r.status === "fulfilled") map[r.value[0]] = r.value[1];
  });
  return map;
}
