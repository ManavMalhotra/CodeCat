package app.service;

import app.model.Course;
import app.model.Enrollment;
import com.google.cloud.firestore.Firestore;
import com.google.firebase.cloud.FirestoreClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.UUID;
import java.util.ArrayList;
import java.util.Map;
import java.util.HashMap;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import app.model.EnrollmentStats;

@Service
public class EnrollmentService {

    private static final String COLLECTION = "enrollments";
    private static final Logger logger = LoggerFactory.getLogger(EnrollmentService.class);

    @Autowired
    private CourseService courseService;

    // ==================== GET MY ENROLLED COURSES ====================
    public List<Course> getMyCourses(String studentId) throws Exception {

        Firestore db = FirestoreClient.getFirestore();

        List<Enrollment> enrollments = db.collection(COLLECTION)
                .whereEqualTo("studentId", studentId)
                .whereEqualTo("status", "enrolled")
                .get().get().getDocuments()
                .stream()
                .map(doc -> doc.toObject(Enrollment.class))
                .toList();
        
        if (enrollments.isEmpty()) {
            return new ArrayList<>();
        }

        // Collect all unique course IDs
        List<String> courseIds = enrollments.stream()
                                            .map(Enrollment::getCourseId)
                                            .distinct()
                                            .filter(java.util.Objects::nonNull)
                                            .toList();

        if (courseIds.isEmpty()) {
            return new ArrayList<>();
        }

        // Fetch course documents by ID in batches (avoids whereIn 10/30 limit and missing internal id field).
        List<com.google.cloud.firestore.DocumentReference> refs = courseIds.stream()
                .map(id -> db.collection("courses").document(id))
                .toList();
        List<Course> courses = new ArrayList<>();
        for (int i = 0; i < refs.size(); i += 100) {
            List<com.google.cloud.firestore.DocumentReference> batch =
                    refs.subList(i, Math.min(i + 100, refs.size()));
            for (var doc : db.getAll(batch.toArray(new com.google.cloud.firestore.DocumentReference[0])).get()) {
                if (doc.exists()) {
                    Course course = doc.toObject(Course.class);
                    if (course != null) {
                        if (course.getId() == null || course.getId().isEmpty()) {
                            course.setId(doc.getId());
                        }
                        courses.add(course);
                    }
                }
            }
        }

        return courses;
    }

       public List<Enrollment> getAllEnrollments() throws Exception {
        try {
            Firestore db = FirestoreClient.getFirestore();
            return db.collection(COLLECTION)
                    .get()
                    .get()
                    .getDocuments()
                    .stream()
                    .map(doc -> doc.toObject(Enrollment.class))
                    .filter(e -> e != null)
                    .collect(java.util.stream.Collectors.toList());
        } catch (Exception e) {
            logger.error("Failed to fetch all enrollments: {}", e.getMessage());
            return new ArrayList<>();
        }
    }

    // ==================== GET ENROLLMENTS BY COURSE ====================
    public List<Enrollment> getEnrollmentsByCourse(String courseId) throws Exception {
        Firestore db = FirestoreClient.getFirestore();

        List<Enrollment> enrollments = db.collection(COLLECTION)
                .whereEqualTo("courseId", courseId)
                .get()
                .get()
                .getDocuments()
                .stream()
                .map(doc -> doc.toObject(Enrollment.class))
                .toList();

        return enrollments;
    }

    // ==================== ADMIN ENROLL (bypass token user validation) ====================
    public Enrollment enrollAsAdmin(String studentId, String courseId) throws Exception {
        return enrollAsAdmin(studentId, courseId, null);
    }

    public Enrollment enrollAsAdmin(String studentId, String courseId, String teacherId) throws Exception {
        Firestore db = FirestoreClient.getFirestore();

        logger.info("Admin enrollment: studentId={}, courseId={}", studentId, courseId);
        
        // Validate course exists (with detailed logging)
        Course course = null;
        try {
            logger.info("Attempting to fetch course from service: {}", courseId);
            course = courseService.getCourseById(courseId);
            
            if (course == null) {
                logger.warn("Course service returned null for courseId: {}", courseId);
                // Try to fetch from Firebase directly as fallback
                logger.info("Attempting fallback: fetching course from Firebase");
                var courseDoc = db.collection("courses").document(courseId).get().get();
                if (courseDoc.exists()) {
                    logger.info("Course found in Firebase");
                    course = courseDoc.toObject(Course.class);
                } else {
                    logger.error("Course not found in Firebase either: {}", courseId);
                    throw new RuntimeException("Course not found. The course may have been deleted.");
                }
            } else {
                logger.info("Course found from service: {}", course.getTitle() != null ? course.getTitle() : course.getId());
            }
            
            // Validate capacity if course found
            int max = course.getMaxStudents();
            if (max > 0) {
                long enrolledCount = db.collection(COLLECTION)
                        .whereEqualTo("courseId", courseId)
                        .whereEqualTo("status", "enrolled")
                        .get()
                        .get()
                        .getDocuments()
                        .size();

                if (enrolledCount >= max) {
                    logger.warn("Course {} is full ({} / {})", courseId, enrolledCount, max);
                    throw new RuntimeException("Enrollment failed: course is full");
                }
            }
        } catch (RuntimeException e) {
            logger.error("Course validation error: {}", e.getMessage());
            throw e;
        } catch (Exception e) {
            logger.error("Failed to validate course: {}", e.getMessage());
            throw new RuntimeException("Failed to validate course: " + e.getMessage());
        }

        // Check duplicate
        try {
            boolean already = !db.collection(COLLECTION)
                    .whereEqualTo("studentId", studentId)
                    .whereEqualTo("courseId", courseId)
                    .get().get().isEmpty();

            if (already) {
                logger.warn("Student {} already enrolled in course {}", studentId, courseId);
                throw new RuntimeException("Student already enrolled in this course");
            }
        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            logger.error("Failed to check enrollment: {}", e.getMessage());
            throw new RuntimeException("Failed to check enrollment: " + e.getMessage());
        }

        // Save enrollment
        try {
            Enrollment enrollment = new Enrollment();
            enrollment.setId(UUID.randomUUID().toString());
            enrollment.setStudentId(studentId);
            enrollment.setCourseId(courseId);
            if (teacherId != null && !teacherId.isBlank()) {
                enrollment.setTeacherId(teacherId.trim());
            }
            enrollment.setPaymentStatus("paid");
            enrollment.setStatus("enrolled");
            enrollment.setCreatedAt(System.currentTimeMillis());

            db.collection(COLLECTION)
                    .document(enrollment.getId())
                    .set(enrollment)
                    .get();

            logger.info("Admin enrollment completed: {}", enrollment.getId());
            return enrollment;
        } catch (Exception e) {
            logger.error("Failed to save enrollment: {}", e.getMessage());
            throw new RuntimeException("Failed to save enrollment: " + e.getMessage());
        }
    }

    // ==================== ASSIGN TEACHER TO ENROLLMENT ====================
    public Enrollment assignTeacher(String enrollmentId, String teacherId) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        var docRef = db.collection(COLLECTION).document(enrollmentId);
        var doc = docRef.get().get();
        if (!doc.exists()) {
            return null;
        }
        String cleanTeacherId = (teacherId != null && !teacherId.isBlank()) ? teacherId.trim() : null;
        Map<String, Object> updates = new HashMap<>();
        updates.put("teacherId", cleanTeacherId);
        docRef.set(updates, com.google.cloud.firestore.SetOptions.merge()).get();

        Enrollment updated = docRef.get().get().toObject(Enrollment.class);
        if (updated != null && (updated.getId() == null || updated.getId().isEmpty())) {
            updated.setId(enrollmentId);
        }
        return updated;
    }

    // ==================== BROWSE ALL ACTIVE COURSES ====================
    public List<Course> getAllActiveCourses() {
        return courseService.getAllActiveCourses();
    }

    // ==================== ENROLLMENT STATS ====================
    public EnrollmentStats getEnrollmentStats() throws Exception {
        try {
            Firestore db = FirestoreClient.getFirestore();

            long now = System.currentTimeMillis();
            long weekAgo = now - 7L * 24 * 60 * 60 * 1000;
            long monthAgo = now - 30L * 24 * 60 * 60 * 1000;

            logger.info("Calculating enrollment stats - now: {}, weekAgo: {}, monthAgo: {}", now, weekAgo, monthAgo);

            // Fetch all enrolled enrollments (avoids composite index requirement)
            // Then filter by createdAt in application code
            List<Enrollment> allEnrolled = db.collection(COLLECTION)
                    .whereEqualTo("status", "enrolled")
                    .get().get().getDocuments()
                    .stream()
                    .map(d -> d.toObject(Enrollment.class))
                    .filter(e -> e != null && e.getCreatedAt() > 0)
                    .toList();

            // Filter for recent enrollments (last 30 days) in application code
            List<Enrollment> recent = allEnrolled.stream()
                    .filter(e -> e.getCreatedAt() >= monthAgo)
                    .toList();

            logger.info("Found {} recent enrollments", recent.size());

            int monthlyCount = recent.size();

            // weekly count = those with createdAt >= weekAgo
            int weeklyCount = 0;
            for (Enrollment e : recent) {
                if (e != null && e.getCreatedAt() >= weekAgo) {
                    weeklyCount++;
                }
            }

            logger.info("Weekly count: {}, Monthly count: {}", weeklyCount, monthlyCount);

            // daily counts for last 7 days
            Map<String, Integer> dayMap = new HashMap<>();
            DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd").withZone(ZoneId.systemDefault());
            
            // Initialize dayMap with last 7 days
            for (int i = 6; i >= 0; --i) {
                long dayStart = now - (i * 24L * 60 * 60 * 1000);
                String label = fmt.format(Instant.ofEpochMilli(dayStart));
                dayMap.put(label, 0);
                logger.debug("Initialized day {}: {}", i, label);
            }

            // Aggregate enrollments by day
            for (Enrollment e : recent) {
                if (e != null && e.getCreatedAt() > 0) {
                    String d = fmt.format(Instant.ofEpochMilli(e.getCreatedAt()));
                    dayMap.put(d, dayMap.getOrDefault(d, 0) + 1);
                }
            }

            List<String> labels = new ArrayList<>();
            List<Integer> counts = new ArrayList<>();
            // ensure ordered by date ascending
            for (int i = 6; i >= 0; --i) {
                long dayStart = now - (i * 24L * 60 * 60 * 1000);
                String label = fmt.format(Instant.ofEpochMilli(dayStart));
                labels.add(label);
                counts.add(dayMap.getOrDefault(label, 0));
                logger.debug("Day label: {}, count: {}", label, dayMap.getOrDefault(label, 0));
            }

            EnrollmentStats stats = new EnrollmentStats();
            stats.setMonthlyCount(monthlyCount);
            stats.setWeeklyCount(weeklyCount);
            stats.setDailyLabels(labels);
            stats.setDailyCounts(counts);
            
            logger.info("Enrollment stats calculated successfully");
            return stats;
        } catch (Exception e) {
            logger.error("Error calculating enrollment stats", e);
            throw new RuntimeException("Failed to calculate enrollment stats: " + e.getMessage(), e);
        }
    }
}