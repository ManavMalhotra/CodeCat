
import axios from "axios";
import { auth } from "./firebase";

// Prefer same-origin Next.js rewrites or explicit NEXT_PUBLIC_API_URL
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";
// Create axios instance
const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000, // Increased timeout for potentially longer operations
});

// Auto-attach Firebase ID token to every request
api.interceptors.request.use(
  async (config) => {
    if (config._skipInterceptor || !auth) return config;

    let user = auth.currentUser;

    if (!user) {
      await new Promise((resolve) => {
        const unsubscribe = auth.onAuthStateChanged((u) => {
          user = u;
          unsubscribe();
          resolve();
        });
      });
    }

    if (user) {
      const token = await user.getIdToken();
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const responseData = error.response?.data;

    console.error(`[API Error] Status: ${status}`, {
      path: error.config?.url,
      method: error.config?.method,
      data: responseData,
      message: error.message
    });

    if (error.code === "ERR_NETWORK") {
      const networkError = new Error("Could not reach the server. Please check your connection and try again.");
      networkError.status = status;
      return Promise.reject(networkError);
    }
    
    // Handle HTML responses (Proxy 404s or Server 500s masked as HTML)
    if (
      typeof responseData === "string" &&
      responseData.trim().startsWith("<")
    ) {
      return Promise.reject(new Error(`Server Error: ${status} ${error.response?.statusText}`));
    }

    let message = "Something went wrong";

    if (responseData?.error) {
      message = responseData.error;
    } else if (responseData?.message) {
      message = responseData.message;
    } else if (typeof responseData === "string" && responseData.length > 0) {
      message = responseData;
    } else if (error.message) {
      message = error.message;
    }
    const customError = new Error(message);
    customError.status = status;
    customError.response = error.response;
    return Promise.reject(customError);
  }
);

// ─────────────────────────────────────────────
// 👤 USER APIs
// ─────────────────────────────────────────────
export const getMe = () => api.get("/api/me");
export const createUser = (userData) => api.post("/api/users", userData);
export const getUserById = (id) => api.get(`/api/users/${id}`);
export const getPublicProfile = (id) =>
  api.get(`/api/users/public/${encodeURIComponent(id)}`, { _skipInterceptor: true });
export const getPublicTeachers = () =>
  api.get("/api/users/public/teachers", { _skipInterceptor: true });

// ─────────────────────────────────────────────
// 📚 COURSE APIs
// ─────────────────────────────────────────────
export const getAllCourses = () => api.get("/api/courses");
export const getCourseById = (id) => api.get(`/api/courses/${id}`);
export const createCourse = (data) => api.post("/api/courses", data);
export const updateCourse = (id, data) => api.put(`/api/courses/${id}`, data);
export const updateCourseStatus = (id, isPublished) => api.patch(`/api/courses/${id}/status`, { isPublished });
export const deleteCourse = (id) => api.delete(`/api/courses/${id}`);

// ─────────────────────────────────────────────
// 🎓 ENROLLMENT APIs
// ─────────────────────────────────────────────
export const getMyCourses = () => api.get("/api/my-courses");

export const getEnrollmentsByCourse = (courseId) =>
  api.get(`/api/enrollments/course/${courseId}`);

// ===================== ENROLLMENT REQUEST APIs =====================
export const createEnrollmentRequest = (data) =>
  api.post("/api/enrollment-requests", data);

export const getEnrollmentRequests = () =>
  api.get("/api/enrollment-requests");

export const approveEnrollmentRequest = (id) =>
  api.post(`/api/enrollment-requests/${id}/approve`);

export const rejectEnrollmentRequest = (id, reason) =>
  api.post(`/api/enrollment-requests/${id}/reject`, reason || "");

export const getEnrollmentStats = () => api.get('/api/enrollments/stats');
export const adminEnrollStudent = (studentId, courseId, teacherId = "") =>
  api.post("/api/enrollment-requests/admin-enroll", {
    studentId,
    courseId,
    ...(teacherId ? { teacherId } : {}),
  });
export const assignEnrollmentTeacher = (enrollmentId, teacherId) =>
  api.put(`/api/enrollments/${enrollmentId}/teacher`, { teacherId: teacherId || "" });

// ─────────────────────────────────────────────
// 📅 CLASS APIs
// ─────────────────────────────────────────────
export const getAllClasses = () => api.get("/api/classes");
export const getTeacherClasses = () => api.get("/api/classes/teacher");
export const getStudentClasses = () => api.get("/api/classes/student");
export const createClass = (data) => api.post("/api/classes", data);
export const getClassesByCourse = (courseId) => api.get(`/api/classes/course/${courseId}`);
export const deleteClass = (classId) => api.delete(`/api/classes/${classId}`);
export const updateClass = (classId, data) => api.put(`/api/classes/${classId}`, data);

export const rescheduleClass = (id, data) =>
  api.put(`/api/classes/${id}/reschedule`, data);
export const cancelClass = (id, reason = "") =>
  api.post(`/api/classes/${id}/cancel`, reason ? { reason } : {});

// ─────────────────────────────────────────────
// 🔔 NOTIFICATION APIs
// ─────────────────────────────────────────────
export const getNotifications = () => api.get("/api/notifications");
export const markNotificationRead = (id) => api.put(`/api/notifications/${id}/read`);
export const markAllNotificationsRead = () => api.put("/api/notifications/read-all");

// ─────────────────────────────────────────────
// 🕒 AVAILABILITY APIs
// ─────────────────────────────────────────────
export const getAllAvailability = () => api.get("/api/availability");
export const getTeacherAvailability = (teacherId) =>
  api.get(`/api/availability/${teacherId}`);

export const addAvailabilitySlot = (data) =>
  api.post("/api/availability", data);

export const updateAvailabilitySlot = (id, data) =>
  api.put(`/api/availability/${id}`, data);

export const deleteAvailabilitySlot = (id) =>
  api.delete(`/api/availability/${id}`);

// ─────────────────────────────────────────────
// 💰 EARNINGS APIs
// ─────────────────────────────────────────────
export const getTeacherEarnings = () => api.get("/api/earnings");
export const getMonthlyEarnings = () => api.get("/api/earnings/monthly");

// ─────────────────────────────────────────────
// 🧪 HEALTH CHECK
// ─────────────────────────────────────────────
export const checkHealth = () => api.get("/api/health");

// ─────────────────────────────────────────────
// 🧑‍🏫 TEACHER REQUEST
// ─────────────────────────────────────────────
export const applyAsTeacher = (data) =>
  api.post("/api/teacher-requests", data);

// ─────────────────────────────────────────────
// 🛠️ ADMIN APIs
// ─────────────────────────────────────────────
export const getTeacherRequests = () =>
  api.get("/api/teacher-requests");

export const approveTeacherRequest = (id, approvalData) => // Keep this one
  api.post(`/api/teacher-requests/${id}/approve`, approvalData);

export const rejectTeacherRequest = (id) =>
  api.put(`/api/teacher-requests/${id}/reject`);

export const getAllUsers = () => api.get("/api/admin/users");

export const blockUser = (id) => api.put(`/api/admin/user/${id}/block`);
export const unblockUser = (id) => api.put(`/api/admin/user/${id}/unblock`);
export const setUserEarningsDisabled = (id, earningsDisabled) =>
  api.put(`/api/admin/user/${id}/earnings`, { earningsDisabled: Boolean(earningsDisabled) });

export const getAdminDashboard = async () => {
   try {
    return await api.get("/api/admin/dashboard", {
      timeout: 30000 // ✅ 30 seconds
    });
  } catch (err) {
    if (err.status === 500) {
      console.warn("[api.js] Admin Dashboard aggregator failed.");
    }
    throw err;
  }
};

export const createTeacher = (teacherData) =>
  api.post("/api/admin/create-teacher", teacherData);

// ─────────────────────────────────────────────
// 📊 ANALYTICS APIs
// ─────────────────────────────────────────────
export const getAnalytics = () => api.get("/api/admin/analytics");

// ─────────────────────────────────────────────
// 💳 PAYMENTS APIs
// ─────────────────────────────────────────────
// Payment initiation and processing
export const initiatePayment = (courseId, amount, description) =>
  api.post("/api/payments/initiate", { courseId, amount, description });

export const processPayment = (amount, courseId) =>
  api.post("/api/payments/process", { amount, courseId });

export const confirmPayment = (paymentId) =>
  api.post(`/api/payments/confirm?paymentId=${paymentId}`);

// Payment history and info
export const getPayments = () => api.get("/api/payments");

export const getPaymentSummary = () => api.get("/api/payments/summary");

export const getAllPayments = () => api.get("/api/payments/admin/all");

// Refunds
export const refundPayment = (paymentId, amount, reason) =>
  api.post("/api/payments/refund", { paymentId, amount, reason }, {
    params: { paymentId }
  });

// Payment methods
export const getPaymentMethods = () => api.get("/api/payments/methods");

export const saveCreditCard = (cardToken, isDefault) =>
  api.post("/api/payments/methods/save", { cardToken, isDefault });

export const deletePaymentMethod = (methodId) =>
  api.delete(`/api/payments/methods/${methodId}`);

// Teacher payouts
export const getTeacherPayouts = () => api.get("/api/payments/payouts");

export const createTeacherPayout = (amount, description) =>
  api.post("/api/payments/payouts", null, {
    params: { amount, description }
  });

// Payment health check
export const checkPaymentServiceHealth = () => 
  api.get("/api/payments/health");

// ─────────────────────────────────────────────
// 🎧 SUPPORT APIs
// ─────────────────────────────────────────────
export const getSupportTickets = async () => {
  try {
    return await api.get("/api/admin/support/tickets");
  } catch (err) {
    if (err.status === 404) {
      return api.get("/api/support/tickets");
    }
    throw err;
  }
};

export const createSupportTicket = async (data) => {
  try {
    const payload = { ...data };
    try {
      const user = auth.currentUser;
      if (user && user.email) payload.userEmail = user.email;
    } catch (e) {}
    return await api.post("/api/admin/support/tickets", payload);
  } catch (err) {
    if (err.status === 404) {
      return api.post("/api/support/tickets", data);
    }
    throw err;
  }
};

export const syncSupportTicket = (ticket) =>
  api.post('/api/admin/support/tickets/sync', ticket);

export const updateSupportTicket = async (id, updates) => {
  try {
    return await api.put(`/api/admin/support/tickets/${id}`, updates);
  } catch (err) {
    if (err.status === 404) {
      return api.put(`/api/support/tickets/${id}`, updates);
    }
    throw err;
  }
};

export const deleteSupportTicket = async (id) => {
  try {
    return await api.delete(`/api/admin/support/tickets/${id}`);
  } catch (err) {
    if (err.status === 404 || err.status === 403) {
      return api.delete(`/api/support/tickets/${id}`);
    }
    throw err;
  }
};

// ─────────────────────────────────────────────
// PLATFORM SETTINGS APIs
// ─────────────────────────────────────────────
export const getPlatformSettings = () => api.get("/api/admin/settings");
export const updatePlatformSettings = (data) => api.put("/api/admin/settings", data);

// ─────────────────────────────────────────────
// ⚙️ SETTINGS APIs
// ─────────────────────────────────────────────
export const updateUserProfile = (data) =>
  api.put("/api/users/profile", data);

// ─────────────────────────────────────────────
// 📖 MODULE APIs
// ─────────────────────────────────────────────
export const createModule = (data) => api.post("/api/modules", data);
export const getModule = (moduleId) => api.get(`/api/modules/${moduleId}`);
export const getModulesByCourse = (courseId) => api.get(`/api/modules/course/${courseId}`);
export const updateModule = (moduleId, data) => api.put(`/api/modules/${moduleId}`, data);
export const deleteModule = (moduleId) => api.delete(`/api/modules/${moduleId}`);
export const reorderModules = (courseId, moduleIds) => {
  const anchorId = moduleIds?.[0] || courseId;
  return api.post(`/api/modules/${anchorId}/reorder`, { moduleIds });
};

// ─────────────────────────────────────────────
// 🎬 LESSON APIs
// ─────────────────────────────────────────────
export const createLesson = (data) => api.post("/api/lessons", data);
export const getLesson = (lessonId) => api.get(`/api/lessons/${lessonId}`);
export const getLessonsByModule = (moduleId) => api.get(`/api/lessons/module/${moduleId}`);
export const updateLesson = (lessonId, data) => api.put(`/api/lessons/${lessonId}`, data);
export const deleteLesson = (lessonId) => api.delete(`/api/lessons/${lessonId}`);
export const reorderLessons = (moduleId, lessonIds) =>
  api.post(`/api/modules/${moduleId}/lessons/reorder`, { lessonIds });

// ─────────────────────────────────────────────
// 📊 PROGRESS APIs
// ─────────────────────────────────────────────
export const createProgress = (data) => api.post("/api/progress", data);
export const getProgress = (progressId) => api.get(`/api/progress/${progressId}`);
export const getProgressByLesson = (studentId, lessonId) =>
  api.get(`/api/progress/lesson/${studentId}/${lessonId}`);
export const getCourseProgress = (studentId, courseId, totalLessons) =>
  api.get(`/api/progress/course/${studentId}/${courseId}`, { params: { totalLessons } });
export const markLessonComplete = (studentId, courseId, lessonId) =>
  api.post(`/api/progress/${studentId}/${courseId}/${lessonId}/mark-complete`);
export const updateProgress = (progressId, data) =>
  api.put(`/api/progress/${progressId}`, data);

// ─────────────────────────────────────────────
// ❓ QUIZ APIs
// ─────────────────────────────────────────────
export const createQuiz = (data) => api.post("/api/quizzes", data);
export const getQuiz = (quizId) => api.get(`/api/quizzes/${quizId}`);
export const getQuizzesByLesson = (lessonId) => api.get(`/api/quizzes/lesson/${lessonId}`);
export const updateQuiz = (quizId, data) => api.put(`/api/quizzes/${quizId}`, data);
export const deleteQuiz = (quizId) => api.delete(`/api/quizzes/${quizId}`);

// ─────────────────────────────────────────────
// 📝 ASSIGNMENT APIs
// ─────────────────────────────────────────────
export const createAssignment = (data) => api.post("/api/assignments", data);
export const getAssignment = (assignmentId) => api.get(`/api/assignments/${assignmentId}`);
export const getAssignmentsByLesson = (lessonId) => api.get(`/api/assignments/lesson/${lessonId}`);
export const getAssignmentsByCourse = (courseId) => api.get(`/api/assignments/course/${courseId}`); // ✅ Add kiya
export const updateAssignment = (assignmentId, data) => api.put(`/api/assignments/${assignmentId}`, data);
export const deleteAssignment = (assignmentId) => api.delete(`/api/assignments/${assignmentId}`);

// ─────────────────────────────────────────────
// 📤 SUBMISSION APIs
// ─────────────────────────────────────────────
export const createSubmission = (data) => api.post("/api/submissions", data);
export const updateSubmission = (id, data) => api.put(`/api/submissions/${id}`, data);
export const getSubmissionsByAssignment = (assignmentId) =>
  api.get(`/api/submissions/assignment/${assignmentId}`);
export const getMySubmissions = () => api.get("/api/submissions/my");

// ─────────────────────────────────────────────
// 📤 FILE UPLOAD - Cloudinary
// ─────────────────────────────────────────────
export const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", "skillnest_assignments");

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/drzjvnmfk/raw/upload`, // ✅ Fixed URL
    { method: "POST", body: formData }
  );

  const data = await res.json();
  return data.secure_url;
};

const CLOUDINARY_CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "drzjvnmfk";
const CLOUDINARY_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "skillnest_assignments";

async function compressAvatarFile(file, maxSize = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read selected image."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Unsupported image format. Try PNG, JPG, or WebP."));
      img.onload = () => {
        const side = Math.min(img.width, img.height);
        const sx = Math.floor((img.width - side) / 2);
        const sy = Math.floor((img.height - side) / 2);
        const canvas = document.createElement("canvas");
        canvas.width = maxSize;
        canvas.height = maxSize;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Browser could not process image."));
          return;
        }
        ctx.fillStyle = "#FAF7F2";
        ctx.fillRect(0, 0, maxSize, maxSize);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize);

        let quality = 0.84;
        let dataUrl = canvas.toDataURL("image/jpeg", quality);
        while (dataUrl.length > 105000 && quality > 0.45) {
          quality -= 0.12;
          dataUrl = canvas.toDataURL("image/jpeg", quality);
        }
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Could not compress image."));
              return;
            }
            resolve({ blob, dataUrl });
          },
          "image/jpeg",
          quality
        );
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const uploadAvatar = async (file) => {
  if (!file || !String(file.type || "").startsWith("image/")) {
    throw new Error("Please select an image file (JPG, PNG, or WebP).");
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error("Please pick an image smaller than 15 MB.");
  }

  const { blob, dataUrl } = await compressAvatarFile(file, 256);

  // Try Cloudinary first (auto then image endpoint) if reachable & preset accepts images.
  for (const resource of ["auto", "image"]) {
    try {
      const formData = new FormData();
      formData.append("file", blob, "avatar.jpg");
      formData.append("upload_preset", CLOUDINARY_PRESET);
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/${resource}/upload`,
        { method: "POST", body: formData }
      );
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data?.secure_url && /^https:\/\//i.test(data.secure_url)) {
          return { url: data.secure_url, source: "cloudinary" };
        }
      }
    } catch {
      // Fall through to next endpoint or compressed inline image.
    }
  }

  // Fallback: save compressed JPEG data URI (strictly validated on backend).
  if (dataUrl && dataUrl.length <= 120000) {
    return { url: dataUrl, source: "inline" };
  }
  throw new Error("Image could not be uploaded. Try choosing a smaller photo or pasting a URL.");
};

export default api;
