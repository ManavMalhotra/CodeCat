import { QueryClient } from "@tanstack/react-query";

// Tuned for Firebase Spark free tier (50k reads / 20k writes daily):
// keep fetched views warm across route changes and avoid focus/reconnect bursts.
export const STALE = {
  STATIC: 30 * 60 * 1000,
  CATALOG: 10 * 60 * 1000,
  NORMAL: 5 * 60 * 1000,
  LIVE: 60 * 1000,
};

export const queryKeys = {
  me: ["me"],
  platformSettings: ["platform-settings"],
  publicTeachers: ["public", "teachers"],
  publicProfile: (id) => ["public", "profile", id],
  user: (id) => ["user", id],

  courses: ["courses"],
  course: (id) => ["course", id],
  myCourses: (uid) => ["my-courses", uid],
  courseOutline: (courseId) => ["course-outline", courseId],
  courseProgressMap: (uid, courseIds) => ["course-progress-map", uid, courseIds],
  courseAssignments: (courseId) => ["assignments", "course", courseId],
  assignmentSubmissions: (assignmentId) => ["submissions", "assignment", assignmentId],
  mySubmissions: (uid) => ["submissions", "my", uid],

  allClasses: ["classes", "all"],
  notifications: (uid) => ["notifications", uid],
  teacherClasses: (uid) => ["classes", "teacher", uid],
  studentClasses: (uid) => ["classes", "student", uid],
  courseClasses: (courseId) => ["classes", "course", courseId],

  allAvailability: ["availability", "all"],
  teacherAvailability: (teacherId) => ["availability", teacherId],

  teacherEarnings: (uid) => ["earnings", uid],
  monthlyEarnings: (uid) => ["earnings", "monthly", uid],

  adminDashboard: ["admin", "dashboard"],
  allUsers: ["admin", "users"],
  teacherRequests: ["admin", "teacher-requests"],
  enrollmentRequests: ["admin", "enrollment-requests"],
  enrollmentsByCourse: (courseId) => ["enrollments", "course", courseId],
  enrollmentStats: ["admin", "enrollment-stats"],
  analytics: ["admin", "analytics"],
  payments: ["admin", "payments"],
  paymentSummary: ["admin", "payments", "summary"],
  teacherPayouts: ["admin", "payments", "payouts"],
  supportTickets: (uid) => ["support-tickets", uid || "all"],
};

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: STALE.NORMAL,
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        retry: (failureCount, error) => {
          const status = error?.status;
          if (status >= 400 && status < 500) return false;
          return failureCount < 1;
        },
      },
      mutations: {
        retry: false,
      },
    },
  });
}
