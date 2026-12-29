package app.controller;

import app.model.Course;
import app.model.Enrollment;
import app.model.User;
import app.service.EnrollmentService;
import app.service.CourseService;
import app.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import app.model.EnrollmentRequest;
import app.model.EnrollmentRequestDto;
import com.google.cloud.firestore.Firestore;
import com.google.firebase.cloud.FirestoreClient;
import app.model.EnrollmentStats;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/api")

public class EnrollmentController {

    private static final Logger logger = LoggerFactory.getLogger(EnrollmentController.class);

    @Autowired
    private EnrollmentService enrollmentService;
    
    @Autowired
    private CourseService courseService;
    
    @Autowired
    private UserService userService;

    private static boolean hasRole(HttpServletRequest request, String... allowed) {
        Object role = request.getAttribute("role");
        for (String name : allowed) {
            if (role != null && name.equalsIgnoreCase(role.toString())) return true;
        }
        return false;
    }

    private static ResponseEntity<?> forbidden(String message) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(message);
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Enrollment Service is running 🚀");
    }

    @GetMapping("/my-courses")
    public ResponseEntity<?> getMyCourses(HttpServletRequest request) {
        try {
            String uid = (String) request.getAttribute("uid");

            if (uid == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("Unauthorized: UID missing");
            }

            List<Course> courses = enrollmentService.getMyCourses(uid);
            return ResponseEntity.ok(courses);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to fetch enrolled courses");
        }
    }

       @GetMapping("/enrollments")
    public ResponseEntity<?> getAllEnrollments(HttpServletRequest request) {
        if (!hasRole(request, "admin")) return forbidden("Admin only");
        try {
            List<app.model.Enrollment> list = enrollmentService.getAllEnrollments();
            return ResponseEntity.ok(list);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to fetch all enrollments");
        }
    }

    @GetMapping("/enrollments/course/{courseId}")
    public ResponseEntity<?> getEnrollmentsByCourse(@PathVariable String courseId, HttpServletRequest request) {
        if (!hasRole(request, "admin", "teacher")) return forbidden("Teachers and admins only");
        try {
            List<app.model.Enrollment> list = enrollmentService.getEnrollmentsByCourse(courseId);
            return ResponseEntity.ok(list);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to fetch enrollments for course");
        }
    }

    @GetMapping("/enrollments/stats")
    public ResponseEntity<?> getEnrollmentStats(HttpServletRequest request) {
        if (!hasRole(request, "admin")) return forbidden("Admin only");
        try {
            EnrollmentStats stats = enrollmentService.getEnrollmentStats();
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to compute enrollment stats");
        }
    }

    // ==================== Enrollment Requests ====================
    // ✅ Admin direct enrollment endpoint
@PostMapping("/enrollment-requests/admin-enroll")
public ResponseEntity<?> adminEnroll(@RequestBody EnrollmentRequest req, 
                                      HttpServletRequest request) {
    try {
        String adminUid = (String) request.getAttribute("uid");
        String role = (String) request.getAttribute("role");
        
        if (adminUid == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        if (!"admin".equalsIgnoreCase(role)) return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Admin only");

        // ✅ studentId request body se lo - admin ka nahi
        if (req.getStudentId() == null || req.getCourseId() == null) {
            return ResponseEntity.badRequest().body("studentId and courseId required");
        }

        // ✅ Direct enrollment - request create kiye bina
        Enrollment enrollment = enrollmentService.enrollAsAdmin(req.getStudentId(), req.getCourseId(), req.getTeacherId());
        return ResponseEntity.ok(enrollment);
        
    } catch (RuntimeException re) {
        return ResponseEntity.badRequest().body(re.getMessage());
    } catch (Exception e) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Failed to enroll: " + e.getMessage());
    }
}

    @PutMapping("/enrollments/{id}/teacher")
    public ResponseEntity<?> assignTeacherToEnrollment(@PathVariable String id,
                                                       @RequestBody Map<String, String> body,
                                                       HttpServletRequest request) {
        try {
            String adminUid = (String) request.getAttribute("uid");
            String role = (String) request.getAttribute("role");
            if (adminUid == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
            if (!"admin".equalsIgnoreCase(role)) return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Admin only");

            String teacherId = body != null ? body.get("teacherId") : null;
            Enrollment updated = enrollmentService.assignTeacher(id, teacherId);
            if (updated == null) return ResponseEntity.notFound().build();
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            logger.error("Failed to assign teacher to enrollment {}", id, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to assign teacher: " + e.getMessage());
        }
    }
    @PostMapping("/enrollment-requests")
    public ResponseEntity<?> createEnrollmentRequest(@RequestBody EnrollmentRequest req, HttpServletRequest request) {
        try {
            String uid = (String) request.getAttribute("uid");
            if (uid == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");

            Firestore db = FirestoreClient.getFirestore();
            if (req.getCourseId() == null || req.getCourseId().isEmpty()) {
                return ResponseEntity.badRequest().body("courseId is required");
            }

            req.setId(UUID.randomUUID().toString());
            req.setStudentId(uid);
            req.setStatus("pending");
            req.setCreatedAt(System.currentTimeMillis());

            db.collection("enrollment_requests").document(req.getId()).set(req).get();
            return ResponseEntity.status(HttpStatus.CREATED).body(req);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to create request");
        }
    }

    @GetMapping("/enrollment-requests")
    public ResponseEntity<?> listEnrollmentRequests(HttpServletRequest request) {
        if (!hasRole(request, "admin")) return forbidden("Admin only");
        try {
            Firestore db = FirestoreClient.getFirestore();
            List<EnrollmentRequest> list = db.collection("enrollment_requests").whereEqualTo("status", "pending").get().get().getDocuments()
                    .stream().map(d -> d.toObject(EnrollmentRequest.class)).toList();
            return ResponseEntity.ok(list);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to fetch requests");
        }
    }

    @GetMapping("/enrollment-requests/enriched/all")
    public ResponseEntity<?> listEnrollmentRequestsEnriched(HttpServletRequest request) {
        if (!hasRole(request, "admin")) return forbidden("Admin only");
        try {
            Firestore db = FirestoreClient.getFirestore();
            List<EnrollmentRequest> list = db.collection("enrollment_requests").get().get().getDocuments()
                    .stream().map(d -> d.toObject(EnrollmentRequest.class)).toList();
            
            if (list.isEmpty()) {
                return ResponseEntity.ok(new ArrayList<>());
            }

            // Collect all unique student and course IDs
            List<String> studentIds = list.stream()
                                          .map(EnrollmentRequest::getStudentId)
                                          .distinct()
                                          .filter(java.util.Objects::nonNull)
                                          .toList();
            List<String> courseIds = list.stream()
                                         .map(EnrollmentRequest::getCourseId)
                                         .distinct()
                                         .filter(java.util.Objects::nonNull)
                                         .toList();

            // Fetch all unique users and courses once
            Map<String, User> userMap = new HashMap<>();
            for (String studentId : studentIds) {
                try {
                    User user = userService.getUserById(studentId);
                    if (user != null) userMap.put(studentId, user);
                } catch (Exception e) {
                    logger.warn("Failed to fetch user {} for enrichment: {}", studentId, e.getMessage());
                }
            }

            Map<String, Course> courseMap = new HashMap<>();
            for (String courseId : courseIds) {
                try {
                    Course course = courseService.getCourseById(courseId);
                    if (course != null) courseMap.put(courseId, course);
                } catch (Exception e) {
                    logger.warn("Failed to fetch course {} for enrichment: {}", courseId, e.getMessage());
                }
            }

            // Enrich each request with student and course details
            List<EnrollmentRequestDto> enriched = list.stream().map(req -> {
                User user = userMap.get(req.getStudentId());
                Course course = courseMap.get(req.getCourseId());

                String studentName = (user != null && user.getName() != null) ? user.getName() : "Unknown";
                String studentEmail = (user != null && user.getEmail() != null) ? user.getEmail() : "unknown@example.com";
                String courseName = (course != null && course.getTitle() != null && !course.getTitle().isEmpty()) ? course.getTitle() : "Unknown Course";

                return new EnrollmentRequestDto(req, studentName, studentEmail, courseName); // Pass original req
            }).collect(Collectors.toList());
            
            return ResponseEntity.ok(enriched);
        } catch (Exception e) {
            logger.error("Failed to fetch enriched requests", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to fetch requests");
        }
    }

    @PostMapping("/enrollment-requests/{id}/approve")
    public ResponseEntity<?> approveRequest(@PathVariable String id, HttpServletRequest request) {
        if (!hasRole(request, "admin")) return forbidden("Admin only");
        try {
            String adminUid = (String) request.getAttribute("uid");
            if (adminUid == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");

            Firestore db = FirestoreClient.getFirestore();
            var doc = db.collection("enrollment_requests").document(id).get().get();
            if (!doc.exists()) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Request not found");

            EnrollmentRequest req = doc.toObject(EnrollmentRequest.class);
            if (req == null) return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Invalid request data");
            if (!"pending".equalsIgnoreCase(req.getStatus())) return ResponseEntity.badRequest().body("Request already processed");

            logger.info("Processing enrollment request: {} for student: {} in course: {}", id, req.getStudentId(), req.getCourseId());

            // Create enrollment (enrollAsAdmin will validate course exists)
            Enrollment e = enrollmentService.enrollAsAdmin(req.getStudentId(), req.getCourseId());

            // Update request
            req.setStatus("approved");
            req.setProcessedAt(System.currentTimeMillis());
            req.setProcessedBy(adminUid);
            db.collection("enrollment_requests").document(id).set(req).get();

            logger.info("Enrollment request approved: {}", id);
            return ResponseEntity.ok(e);
        } catch (RuntimeException re) {
            logger.error("RuntimeException during approval: {}", re.getMessage());
            return ResponseEntity.badRequest().body(re.getMessage());
        } catch (Exception e) {
            logger.error("Exception during approval: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to approve request: " + e.getMessage());
        }
    }

    @PostMapping("/enrollment-requests/{id}/reject")
    public ResponseEntity<?> rejectRequest(@PathVariable String id, @RequestBody(required = false) String reason, HttpServletRequest request) {
        if (!hasRole(request, "admin")) return forbidden("Admin only");
        try {
            String adminUid = (String) request.getAttribute("uid");
            if (adminUid == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");

            Firestore db = FirestoreClient.getFirestore();
            var doc = db.collection("enrollment_requests").document(id).get().get();
            if (!doc.exists()) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Request not found");
            EnrollmentRequest req = doc.toObject(EnrollmentRequest.class);
            if (req == null) return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Invalid request data");
            if (!"pending".equalsIgnoreCase(req.getStatus())) return ResponseEntity.badRequest().body("Request already processed");

            req.setStatus("rejected");
            req.setProcessedAt(System.currentTimeMillis());
            req.setProcessedBy(adminUid);
            db.collection("enrollment_requests").document(id).set(req).get();

            return ResponseEntity.ok(req);
        } catch (Exception e) {
            logger.error("Failed to reject request: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to reject request");
        }
    }
}