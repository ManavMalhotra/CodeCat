package app.service;

import app.model.ClassEntity;
import com.google.cloud.firestore.QueryDocumentSnapshot;
import java.util.ArrayList;
import java.util.stream.Collectors;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.QueryDocumentSnapshot;
import com.google.firebase.cloud.FirestoreClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.UUID;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.ArrayList;
import java.util.List;

@Service
public class ClassService {

    private static final String COLLECTION = "classes";

    @Autowired
    private EmailService emailService;

    @Autowired
    private NotificationService notificationService;

    public List<ClassEntity> getAllClasses() throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        return db.collection(COLLECTION)
                .get()
                .get()
                .getDocuments()
                .stream()
                .map(doc -> {
                    ClassEntity cls = doc.toObject(ClassEntity.class);
                    if (cls != null && (cls.getId() == null || cls.getId().isEmpty())) {
                        cls.setId(doc.getId());
                    }
                    return cls;
                })
                .filter(c -> c != null)
                .toList();
    }

    public ClassEntity getClassById(String id) throws Exception {
        return FirestoreClient.getFirestore().collection(COLLECTION).document(id).get().get()
                .toObject(ClassEntity.class);
    }

    /** True when the user is the course's main teacher or one of its co-teachers. */
    public boolean teachesCourse(String uid, String courseId) throws Exception {
        if (courseId == null || courseId.isBlank()) return false;
        DocumentSnapshot course = FirestoreClient.getFirestore()
                .collection("courses").document(courseId).get().get();
        if (!course.exists()) return false;
        return uid.equals(course.getString("teacherId"))
                || (course.get("teacherIds") instanceof List<?> ids && ids.contains(uid));
    }

    public ClassEntity createClass(ClassEntity classEntity) throws Exception {
        Firestore db = FirestoreClient.getFirestore();

        if (classEntity.getStatus() == null || classEntity.getStatus().isEmpty()) {
            classEntity.setStatus("scheduled");
        }
        String id = "class_" + UUID.randomUUID();
        classEntity.setId(id);
        db.collection(COLLECTION).document(id).set(classEntity).get();

        sendClassNotifications(classEntity, "scheduled", null);

        return classEntity;
    }

    private String formatTimeForZone(String isoStart, String timeZone) {
        if (isoStart == null || isoStart.isBlank()) return "Time TBD";
        try {
            java.time.Instant instant = java.time.Instant.parse(isoStart);
            java.time.ZoneId zone;
            try {
                zone = (timeZone != null && !timeZone.isBlank())
                        ? java.time.ZoneId.of(timeZone.trim())
                        : java.time.ZoneId.of("UTC");
            } catch (Exception ignored) {
                zone = java.time.ZoneId.of("UTC");
            }
            java.time.ZonedDateTime zdt = instant.atZone(zone);
            return java.time.format.DateTimeFormatter
                    .ofPattern("EEE, d MMM yyyy · h:mm a z", java.util.Locale.ENGLISH)
                    .format(zdt);
        } catch (Exception e) {
            return isoStart;
        }
    }

    private void sendClassNotifications(ClassEntity classEntity, String eventType, String reason) {
        // Dispatch off the request thread so SMTP latency cannot block class mutations.
        java.util.concurrent.CompletableFuture.runAsync(() -> {
        try {
            Firestore db = FirestoreClient.getFirestore();
            java.util.Set<String> recipientIds = new java.util.LinkedHashSet<>();

            if (classEntity.getStudentId() != null && !classEntity.getStudentId().isBlank()) {
                recipientIds.add(classEntity.getStudentId().trim());
            } else if (classEntity.getCourseId() != null && !classEntity.getCourseId().isBlank()) {
                List<QueryDocumentSnapshot> enrollments = db.collection("enrollments")
                        .whereEqualTo("courseId", classEntity.getCourseId())
                        .get()
                        .get()
                        .getDocuments();
                for (QueryDocumentSnapshot enrollment : enrollments) {
                    String studentId = enrollment.getString("studentId");
                    if (studentId != null && !studentId.isBlank()) {
                        recipientIds.add(studentId.trim());
                    }
                }
            }

            if (classEntity.getTeacherId() != null && !classEntity.getTeacherId().isBlank()) {
                recipientIds.add(classEntity.getTeacherId().trim());
            }

            String classTitle = (classEntity.getTitle() != null && !classEntity.getTitle().isBlank())
                    ? classEntity.getTitle()
                    : "Live class";
            String notifTitle = "rescheduled".equalsIgnoreCase(eventType)
                    ? "Class rescheduled"
                    : "cancelled".equalsIgnoreCase(eventType)
                        ? "Class cancelled"
                        : "Class scheduled";
            String notifType = "class_" + eventType.toLowerCase();

            for (String recipientId : recipientIds) {
                DocumentSnapshot userDoc = db.collection("users").document(recipientId).get().get();
                if (!userDoc.exists()) continue;

                String email = userDoc.getString("email");
                String name = userDoc.getString("name");
                String role = userDoc.getString("role");
                String tz = userDoc.getString("timezone");
                String formattedTime = formatTimeForZone(classEntity.getStartTime(), tz);

                String link = "teacher".equalsIgnoreCase(role)
                        ? "/teacher/classes"
                        : "admin".equalsIgnoreCase(role)
                            ? "/admin/classes"
                            : "/student/classes";
                String message = classTitle + " · " + formattedTime
                        + (reason != null && !reason.isBlank() ? " (" + reason.trim() + ")" : "");

                try {
                    notificationService.create(recipientId, notifType, notifTitle, message, link, classEntity.getId());
                } catch (Exception nEx) {
                    System.err.println("In-app notification failed for " + recipientId + ": " + nEx.getMessage());
                }

                emailService.sendClassNotification(
                        email, name, classTitle, formattedTime,
                        classEntity.getMeetingLink(), eventType, reason
                );
            }
        } catch (Exception e) {
            System.err.println("Failed to send notifications: " + e.getMessage());
        }
        });
    }
   public List<ClassEntity> getStudentClasses(String studentId) throws Exception {
    Firestore db = FirestoreClient.getFirestore();

    List<QueryDocumentSnapshot> enrollments = db.collection("enrollments")
            .whereEqualTo("studentId", studentId)
            .get()
            .get()
            .getDocuments();

    System.out.println("🔍 StudentId: " + studentId);
    System.out.println("🔍 Enrollments found: " + enrollments.size());

    if (enrollments.isEmpty()) return new ArrayList<>();

    List<String> courseIds = enrollments.stream()
            .map(e -> e.getString("courseId"))
            .filter(id -> id != null)
            .collect(Collectors.toList());

    System.out.println("🔍 CourseIds: " + courseIds);

    List<ClassEntity> allClasses = new ArrayList<>();
    for (String courseId : courseIds) {
        List<QueryDocumentSnapshot> docs = db.collection("classes")
                .whereEqualTo("courseId", courseId)
                .get()
                .get()
                .getDocuments();
        for (QueryDocumentSnapshot doc : docs) {
            ClassEntity cls = doc.toObject(ClassEntity.class);
            if (cls == null) continue;
            if (cls.getId() == null || cls.getId().isEmpty()) cls.setId(doc.getId());
            if (cls.getStudentId() == null || cls.getStudentId().isBlank() || studentId.equals(cls.getStudentId())) {
                allClasses.add(cls);
            }
        }
    }

    System.out.println("🔍 Total classes: " + allClasses.size());
    return allClasses;
}
    public List<ClassEntity> getTeacherClasses(String teacherId) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        Map<String, ClassEntity> byId = new LinkedHashMap<>();

        // Direct assignments (teacherId on class doc)
        List<QueryDocumentSnapshot> direct = db.collection(COLLECTION)
                .whereEqualTo("teacherId", teacherId)
                .get()
                .get()
                .getDocuments();
        for (QueryDocumentSnapshot doc : direct) {
            ClassEntity cls = doc.toObject(ClassEntity.class);
            if (cls != null) {
                if (cls.getId() == null || cls.getId().isEmpty()) cls.setId(doc.getId());
                byId.put(cls.getId(), cls);
            }
        }

        // Course-level assignments (primary teacherId + co-teachers in teacherIds)
        java.util.Set<String> courseIdSet = new java.util.LinkedHashSet<>();
        List<QueryDocumentSnapshot> primaryCourses = db.collection("courses")
                .whereEqualTo("teacherId", teacherId)
                .get()
                .get()
                .getDocuments();
        for (QueryDocumentSnapshot doc : primaryCourses) {
            String id = doc.getString("id");
            courseIdSet.add((id != null && !id.isEmpty()) ? id : doc.getId());
        }
        List<QueryDocumentSnapshot> coCourses = db.collection("courses")
                .whereArrayContains("teacherIds", teacherId)
                .get()
                .get()
                .getDocuments();
        for (QueryDocumentSnapshot doc : coCourses) {
            String id = doc.getString("id");
            courseIdSet.add((id != null && !id.isEmpty()) ? id : doc.getId());
        }
        List<String> courseIds = new ArrayList<>(courseIdSet);

        for (String courseId : courseIds) {
            List<QueryDocumentSnapshot> classes = db.collection(COLLECTION)
                    .whereEqualTo("courseId", courseId)
                    .get()
                    .get()
                    .getDocuments();
            for (QueryDocumentSnapshot doc : classes) {
                ClassEntity cls = doc.toObject(ClassEntity.class);
                if (cls != null) {
                    if (cls.getId() == null || cls.getId().isEmpty()) cls.setId(doc.getId());
                    byId.putIfAbsent(cls.getId(), cls);
                }
            }
        }

        return new ArrayList<>(byId.values());
    }
    public List<ClassEntity> getClassesByCourse(String courseId) throws Exception {
    Firestore db = FirestoreClient.getFirestore();
    return db.collection(COLLECTION)
            .whereEqualTo("courseId", courseId)
            .get()
            .get()
            .getDocuments()
            .stream()
            .map(doc -> doc.toObject(ClassEntity.class))
            .toList();
}


public void deleteClass(String id) throws Exception {
    Firestore db = FirestoreClient.getFirestore();
    db.collection(COLLECTION).document(id).delete().get();
}
    public ClassEntity updateClass(String id, ClassEntity updatedClass) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        DocumentSnapshot doc = db.collection(COLLECTION).document(id).get().get();
        if (!doc.exists()) return null;

        ClassEntity existing = doc.toObject(ClassEntity.class);
        if (existing == null) return null;
        if (existing.getId() == null || existing.getId().isEmpty()) existing.setId(id);

        if (updatedClass.getTitle() != null) existing.setTitle(updatedClass.getTitle());
        if (updatedClass.getStartTime() != null) existing.setStartTime(updatedClass.getStartTime());
        if (updatedClass.getEndTime() != null) existing.setEndTime(updatedClass.getEndTime());
        if (updatedClass.getMeetingLink() != null) existing.setMeetingLink(updatedClass.getMeetingLink());
        if (updatedClass.getStatus() != null) existing.setStatus(updatedClass.getStatus());
        if (updatedClass.getNotes() != null) existing.setNotes(updatedClass.getNotes());
        if (updatedClass.getReason() != null) existing.setReason(updatedClass.getReason());
        if (updatedClass.getTeacherId() != null && !updatedClass.getTeacherId().isEmpty()) {
            existing.setTeacherId(updatedClass.getTeacherId());
        }

        db.collection(COLLECTION).document(id).set(existing).get();
        return existing;
    }

    public ClassEntity cancelClass(String id, String reason) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        DocumentSnapshot doc = db.collection(COLLECTION).document(id).get().get();
        if (!doc.exists()) return null;

        ClassEntity existing = doc.toObject(ClassEntity.class);
        if (existing == null) return null;
        if (existing.getId() == null || existing.getId().isEmpty()) existing.setId(id);

        existing.setStatus("cancelled");
        if (reason != null && !reason.isBlank()) {
            existing.setReason(reason.trim());
        }

        db.collection(COLLECTION).document(id).set(existing).get();
        sendClassNotifications(existing, "cancelled", reason);
        return existing;
    }

    public ClassEntity rescheduleClass(String id, ClassEntity updatedClass) throws Exception {
        Firestore db = FirestoreClient.getFirestore();

        ClassEntity existing = db.collection(COLLECTION)
                .document(id)
                .get()
                .get()
                .toObject(ClassEntity.class);

        if (existing == null) throw new RuntimeException("Class not found");
        if (existing.getId() == null || existing.getId().isEmpty()) existing.setId(id);

        if (updatedClass.getStartTime() != null) {
            existing.setStartTime(updatedClass.getStartTime());
        }
        if (updatedClass.getEndTime() != null) {
            existing.setEndTime(updatedClass.getEndTime());
        }
        if (updatedClass.getMeetingLink() != null) {
            existing.setMeetingLink(updatedClass.getMeetingLink());
        }
        if (updatedClass.getReason() != null) {
            existing.setReason(updatedClass.getReason());
        }

        db.collection(COLLECTION).document(id).set(existing).get();
        sendClassNotifications(existing, "rescheduled", updatedClass.getReason());
        return existing;
    }
}