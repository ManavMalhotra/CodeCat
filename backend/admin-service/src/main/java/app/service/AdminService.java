package app.service;

import java.util.HashMap;
import java.util.Map;
import java.util.List;
import java.util.stream.Collectors;

import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.firebase.cloud.FirestoreClient;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import app.client.CourseServiceClient;
import app.client.EnrollmentServiceClient;
import app.client.UserServiceClient;
import app.dto.CategorizedUsersDTO;
import app.dto.DashboardDTO;
import app.dto.TeacherApprovalDTO;
import app.dto.UserDTO;
import app.model.User;

@Service
public class AdminService {

    private static final Logger logger = LoggerFactory.getLogger(AdminService.class);
    private static final long USERS_CACHE_TTL_MS = 30 * 1000L;
    private static final long DASHBOARD_CACHE_TTL_MS = 60 * 1000L;

    private record CachedValue<T>(T value, long fetchedAt) {}
    private volatile CachedValue<List<UserDTO>> usersCache;
    private volatile CachedValue<DashboardDTO> dashboardCache;

    @Autowired
    private UserServiceClient userClient;

    @Autowired
    private CourseServiceClient courseClient;

    @Autowired
    private EnrollmentServiceClient enrollmentClient;

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private SupportService supportService;

    private List<UserDTO> fetchAllUsersCached() {
        long now = System.currentTimeMillis();
        CachedValue<List<UserDTO>> snapshot = usersCache;
        if (snapshot != null && (now - snapshot.fetchedAt()) < USERS_CACHE_TTL_MS) {
            return snapshot.value();
        }
        List<UserDTO> fetched = userClient.getAllUsersAdmin();
        List<UserDTO> safe = fetched != null ? fetched : List.of();
        usersCache = new CachedValue<>(safe, now);
        return safe;
    }

    private void invalidateAdminCaches() {
        usersCache = null;
        dashboardCache = null;
    }

    // ================== DASHBOARD ==================
    public DashboardDTO getDashboardData() {
        long now = System.currentTimeMillis();
        CachedValue<DashboardDTO> cached = dashboardCache;
        if (cached != null && (now - cached.fetchedAt()) < DASHBOARD_CACHE_TTL_MS) {
            return cached.value();
        }

        // Use null-safe checks to prevent 500 errors if a downstream service is down
        List<UserDTO> users = null;
        List<?> courses = null;
        List<?> enrollments = null;
        
        try {
            users = fetchAllUsersCached();
        } catch (Exception e) {
            logger.error("Failed to fetch users for dashboard: {}", e.getMessage());
        }

        try {
            courses = courseClient.getAllCourses();
        } catch (Exception e) {
            logger.error("Failed to fetch courses for dashboard: {}", e.getMessage());
        }

        try {
            enrollments = enrollmentClient.getAllEnrollments();
        } catch (Exception e) {
            logger.error("Failed to fetch enrollments for dashboard: {}", e.getMessage());
        }

        int totalUsers = (users != null) ? users.size() : 0;
        int totalCourses = (courses != null) ? courses.size() : 0;
        int totalEnrollments = (enrollments != null) ? enrollments.size() : 0;

        // Fetch Revenue from PaymentService
        double revenue = 0.0;
        try {
            Map<String, Object> paymentSummary = paymentService.getSummary();
            if (paymentSummary != null && paymentSummary.get("totalRevenue") != null) {
                revenue = ((Number) paymentSummary.get("totalRevenue")).doubleValue();
            }
        } catch (Exception e) {
            logger.error("Failed to fetch revenue for dashboard: {}", e.getMessage());
            revenue = 0.0;
        }

        int openTickets = supportService.countOpenTickets();

        DashboardDTO result = new DashboardDTO(totalUsers, totalCourses, totalEnrollments, revenue, openTickets);
        dashboardCache = new CachedValue<>(result, now);
        return result;
    }

    // ================== APPROVE TEACHER ==================
    public void approveTeacher(String userId) {
        userClient.approveTeacher(userId);
        invalidateAdminCaches();
    }

    // ================== BLOCK USER ==================
    public void blockUser(String userId) {
        userClient.blockUser(userId);
        invalidateAdminCaches();
    }
    public List<?> getAllUsers() {
        return fetchAllUsersCached();
    }
    // ================== UNBLOCK USER ==================
    public void unblockUser(String userId) {
        userClient.unblockUser(userId);
        invalidateAdminCaches();
    }

    public void setTeacherEarningsDisabled(String userId, boolean disabled) {
        userClient.setTeacherEarningsDisabled(userId, disabled);
        invalidateAdminCaches();
    }
    // ================== ACCOUNT CREATION ==================
    public void createTeacher(User user) throws Exception {
        userClient.createTeacher(user);
        invalidateAdminCaches();
    }

    // ================== APPROVE TEACHER WITH PASSWORD ==================
    public void approveTeacherWithPassword(String requestId, TeacherApprovalDTO approvalData) throws Exception {
        userClient.approveTeacherWithPassword(requestId, approvalData);
        invalidateAdminCaches();
    }

    // ================== GET ALL STUDENTS ==================
    public List<UserDTO> getAllStudents() {
        return fetchAllUsersCached().stream()
                .filter(user -> User.ROLE_STUDENT.equals(user.getRole()))
                .collect(Collectors.toList());
    }

    // ================== GET ALL TEACHERS ==================
    public List<UserDTO> getAllTeachers() {
        return fetchAllUsersCached().stream()
                .filter(user -> User.ROLE_TEACHER.equals(user.getRole()))
                .collect(Collectors.toList());
    }

    // ================== GET ALL BLOCKED USERS ==================
    public List<UserDTO> getAllBlockedUsers() {
        return fetchAllUsersCached().stream()
                .filter(user -> User.STATUS_BLOCKED.equals(user.getStatus()))
                .collect(Collectors.toList());
    }

    // ================== GET CATEGORIZED USERS ==================
    public CategorizedUsersDTO getCategorizedUsers() {
        List<UserDTO> allUsers = fetchAllUsersCached();

        List<UserDTO> students = allUsers.stream()
                .filter(user -> User.ROLE_STUDENT.equals(user.getRole()))
                .collect(Collectors.toList());

        List<UserDTO> teachers = allUsers.stream()
                .filter(user -> User.ROLE_TEACHER.equals(user.getRole()))
                .collect(Collectors.toList());

        List<UserDTO> blockedUsers = allUsers.stream()
                .filter(user -> User.STATUS_BLOCKED.equals(user.getStatus()))
                .collect(Collectors.toList());

        List<UserDTO> activeUsers = allUsers.stream()
                .filter(user -> User.STATUS_ACTIVE.equals(user.getStatus()))
                .collect(Collectors.toList());

        return new CategorizedUsersDTO(
                students,
                teachers,
                blockedUsers,
                students.size(),
                teachers.size(),
                blockedUsers.size(),
                activeUsers.size()
        );
    }

    // ================== GET STUDENTS BY STATUS ==================
    public List<UserDTO> getStudentsByStatus(String status) {
        return fetchAllUsersCached().stream()
                .filter(user -> User.ROLE_STUDENT.equals(user.getRole()) &&
                        status.equals(user.getStatus()))
                .collect(Collectors.toList());
    }

    // ================== GET TEACHERS BY STATUS ==================
    public List<UserDTO> getTeachersByStatus(String status) {
        return fetchAllUsersCached().stream()
                .filter(user -> User.ROLE_TEACHER.equals(user.getRole()) &&
                        status.equals(user.getStatus()))
                .collect(Collectors.toList());
    }

    // ================== PLATFORM SETTINGS ==================
    private static final String SETTINGS_COLLECTION = "platform_settings";
    private static final String SETTINGS_DOC_ID = "default";

    private Map<String, Object> defaultPlatformSettings() {
        Map<String, Object> defaults = new HashMap<>();
        defaults.put("platformName", "CodeCat");
        defaults.put("supportEmail", "support@codecatjunior.com");
        defaults.put("currency", "INR");
        defaults.put("defaultTeacherRate", 500);
        defaults.put("maxCoursePrice", 50000);
        defaults.put("platformFee", 15);
        defaults.put("maintenanceMode", false);
        defaults.put("teacherEarningsEnabled", true);
        return defaults;
    }

    public Map<String, Object> getPlatformSettings() {
        Map<String, Object> settings = defaultPlatformSettings();
        try {
            Firestore db = FirestoreClient.getFirestore();
            DocumentSnapshot doc = db.collection(SETTINGS_COLLECTION).document(SETTINGS_DOC_ID).get().get();
            if (doc.exists() && doc.getData() != null) {
                settings.putAll(doc.getData());
            }
        } catch (Exception e) {
            logger.warn("Using default platform settings (Firestore read failed): {}", e.getMessage());
        }
        return settings;
    }

    public Map<String, Object> updatePlatformSettings(Map<String, Object> incoming) throws Exception {
        Map<String, Object> merged = getPlatformSettings();
        if (incoming != null) {
            for (String key : List.of("platformName", "supportEmail", "currency", "defaultTeacherRate", "maxCoursePrice", "platformFee", "maintenanceMode", "teacherEarningsEnabled")) {
                if (incoming.containsKey(key) && incoming.get(key) != null) {
                    merged.put(key, incoming.get(key));
                }
            }
        }
        String currency = String.valueOf(merged.getOrDefault("currency", "INR")).toUpperCase();
        if (!currency.equals("INR") && !currency.equals("USD")) {
            currency = "INR";
        }
        merged.put("currency", currency);
        merged.put("updatedAt", System.currentTimeMillis());

        Firestore db = FirestoreClient.getFirestore();
        db.collection(SETTINGS_COLLECTION).document(SETTINGS_DOC_ID).set(merged).get();
        return merged;
    }
}