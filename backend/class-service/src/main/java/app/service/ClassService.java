package app.service;

import app.model.ClassEntity;
import com.google.cloud.firestore.QueryDocumentSnapshot;
import java.util.ArrayList;
import java.util.stream.Collectors;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.QueryDocumentSnapshot;
import com.google.firebase.cloud.FirestoreClient;
import org.springframework.scheduling.annotation.Async;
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

    public ClassEntity createClass(ClassEntity classEntity) throws Exception {
        Firestore db = FirestoreClient.getFirestore();

        if (classEntity.getStatus() == null || classEntity.getStatus().isEmpty()) {
            classEntity.setStatus("scheduled");
        }
        String id = "class_" + UUID.randomUUID();
        classEntity.setId(id);
        db.collection(COLLECTION).document(id).set(classEntity).get();

        sendEmailToEnrolledStudents(classEntity);

        return classEntity;
    }
@Async
private void sendEmailToEnrolledStudents(ClassEntity classEntity) {
    try {
        Firestore db = FirestoreClient.getFirestore();

        // Enrollments se students fetch karo
        List<QueryDocumentSnapshot> enrollments = db.collection("enrollments")
                .whereEqualTo("courseId", classEntity.getCourseId())
                .get()
                .get()
                .getDocuments();

        for (QueryDocumentSnapshot enrollment : enrollments) {
            String studentId = enrollment.getString("studentId");

            // User collection se email fetch karo
            DocumentSnapshot userDoc = db.collection("users")
                    .document(studentId)
                    .get()
                    .get();

            if (userDoc.exists()) {
                String email = userDoc.getString("email");
                String name = userDoc.getString("name");

                // Email bhejo
                emailService.sendClassNotification(
                    email, name,
                    classEntity.getTitle(),
                    classEntity.getStartTime(),
                    classEntity.getMeetingLink()
                );
            }
        }
    } catch (Exception e) {
        System.err.println("Failed to send notifications: " + e.getMessage());
    }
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
        List<ClassEntity> classes = db.collection("classes")
                .whereEqualTo("courseId", courseId)
                .get()
                .get()
                .toObjects(ClassEntity.class);
        
        System.out.println("🔍 Classes for " + courseId + ": " + classes.size());
        allClasses.addAll(classes);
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
        return existing;
    }

    public void rescheduleClass(String id, ClassEntity updatedClass) throws Exception {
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
    }
}