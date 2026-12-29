package app.service;

import app.model.Lesson;
import com.google.cloud.firestore.Firestore;
import com.google.firebase.cloud.FirestoreClient;
import com.google.firebase.cloud.StorageClient;
import com.google.cloud.storage.Bucket;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
public class LessonService {

    private static final String COLLECTION = "lessons";
    private static final Logger logger = LoggerFactory.getLogger(LessonService.class);

    private String sanitizeHttpUrl(String raw) {
        if (raw == null) return null;
        String trimmed = raw.trim();
        if (trimmed.isEmpty()) return null;
        if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
            return trimmed;
        }
        return null;
    }

    private void sanitizeResources(Lesson lesson) {
        if (lesson.getSlidesUrl() != null) lesson.setSlidesUrl(sanitizeHttpUrl(lesson.getSlidesUrl()));
        if (lesson.getScratchUrl() != null) lesson.setScratchUrl(sanitizeHttpUrl(lesson.getScratchUrl()));
        if (lesson.getPracticeSheetUrl() != null) lesson.setPracticeSheetUrl(sanitizeHttpUrl(lesson.getPracticeSheetUrl()));
        if (lesson.getNotesPdfUrl() != null) lesson.setNotesPdfUrl(sanitizeHttpUrl(lesson.getNotesPdfUrl()));
        if (lesson.getVideoUrl() != null) lesson.setVideoUrl(sanitizeHttpUrl(lesson.getVideoUrl()));
        if (lesson.getLinks() != null) {
            List<java.util.Map<String, String>> cleanLinks = new java.util.ArrayList<>();
            for (var item : lesson.getLinks()) {
                if (item == null || cleanLinks.size() >= 20) continue;
                String url = sanitizeHttpUrl(item.get("url"));
                if (url == null) continue;
                String label = item.get("label");
                cleanLinks.add(java.util.Map.of(
                        "label", (label != null && !label.isBlank()) ? label.trim() : url,
                        "url", url
                ));
            }
            lesson.setLinks(cleanLinks);
        }
    }

    public String createLesson(Lesson lesson) throws Exception {
        if (lesson.getId() == null || lesson.getId().isEmpty()) {
            lesson.setId(UUID.randomUUID().toString());
        }
        sanitizeResources(lesson);

        Firestore db = FirestoreClient.getFirestore();
        db.collection(COLLECTION).document(lesson.getId()).set(lesson).get();
        return lesson.getId();
    }

    // Naya Method: Video Upload ke saath Lesson Create
    public String createLessonWithVideo(MultipartFile file, Lesson lesson) throws Exception {
        if (lesson.getId() == null || lesson.getId().isEmpty()) {
            lesson.setId(UUID.randomUUID().toString());
        }

        if (file != null && !file.isEmpty()) {
            String fileName = "lessons/" + lesson.getId() + "/" + System.currentTimeMillis() + "_" + file.getOriginalFilename();
            
            Bucket bucket = StorageClient.getInstance().bucket();
            bucket.create(fileName, file.getInputStream(), file.getContentType());

            String videoUrl = "https://firebasestorage.googleapis.com/v0/b/" 
                            + bucket.getName() 
                            + "/o/" 
                            + fileName.replace("/", "%2F") 
                            + "?alt=media";

            lesson.setVideoFileUrl(videoUrl);
            lesson.setVideoFileName(file.getOriginalFilename());
            lesson.setVideoFileSize(file.getSize());
            lesson.setVideoContentType(file.getContentType());
        }

        Firestore db = FirestoreClient.getFirestore();
        db.collection(COLLECTION).document(lesson.getId()).set(lesson).get();

        logger.info("Lesson with video created: {}", lesson.getId());
        return lesson.getId();
    }

    public Lesson getLesson(String lessonId) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        return db.collection(COLLECTION).document(lessonId).get().get().toObject(Lesson.class);
    }

    public List<Lesson> getLessonsByModule(String moduleId) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        List<Lesson> lessons = db.collection(COLLECTION)
                .whereEqualTo("moduleId", moduleId)
                .get().get()
                .toObjects(Lesson.class);
        lessons.sort(Comparator.comparingInt(Lesson::getOrderNo));
        return lessons;
    }

    public String updateLesson(String lessonId, Lesson lesson) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        var docRef = db.collection(COLLECTION).document(lessonId);
        Lesson existing = docRef.get().get().toObject(Lesson.class);
        if (existing != null) {
            if (lesson.getCreatedAt() == 0) lesson.setCreatedAt(existing.getCreatedAt());
            if (lesson.getModuleId() == null || lesson.getModuleId().isEmpty()) lesson.setModuleId(existing.getModuleId());
            if (lesson.getCourseId() == null || lesson.getCourseId().isEmpty()) lesson.setCourseId(existing.getCourseId());
            if (lesson.getVideoFileUrl() == null) lesson.setVideoFileUrl(existing.getVideoFileUrl());
            if (lesson.getVideoFileName() == null) lesson.setVideoFileName(existing.getVideoFileName());
            if (lesson.getVideoFileSize() == null) lesson.setVideoFileSize(existing.getVideoFileSize());
            if (lesson.getVideoContentType() == null) lesson.setVideoContentType(existing.getVideoContentType());
            if (lesson.getNotesPdfUrl() == null) lesson.setNotesPdfUrl(existing.getNotesPdfUrl());
            if (lesson.getSlidesUrl() == null) lesson.setSlidesUrl(existing.getSlidesUrl());
            if (lesson.getTeacherNotes() == null) lesson.setTeacherNotes(existing.getTeacherNotes());
            if (lesson.getScratchUrl() == null) lesson.setScratchUrl(existing.getScratchUrl());
            if (lesson.getPracticeSheetUrl() == null) lesson.setPracticeSheetUrl(existing.getPracticeSheetUrl());
            if (lesson.getLinks() == null) lesson.setLinks(existing.getLinks());
            if (lesson.getContent() == null) lesson.setContent(existing.getContent());
            if (lesson.getVideoUrl() == null) lesson.setVideoUrl(existing.getVideoUrl());
            if (lesson.getTitle() == null || lesson.getTitle().isBlank()) lesson.setTitle(existing.getTitle());
            if (lesson.getType() == null || lesson.getType().isBlank()) lesson.setType(existing.getType());
        }
        sanitizeResources(lesson);
        lesson.setId(lessonId);
        lesson.setUpdatedAt(System.currentTimeMillis());
        docRef.set(lesson, com.google.cloud.firestore.SetOptions.merge()).get();
        return "Lesson updated successfully";
    }

    public String deleteLesson(String lessonId) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        db.collection(COLLECTION).document(lessonId).delete().get();
        return "Lesson deleted successfully";
    }
}