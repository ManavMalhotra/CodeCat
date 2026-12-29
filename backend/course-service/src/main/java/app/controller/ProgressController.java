package app.controller;

import app.model.Progress;
import app.service.ProgressService;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    @Autowired
    private ProgressService progressService;

    private static final Logger logger = LoggerFactory.getLogger(ProgressController.class);

    private static boolean isSelf(HttpServletRequest request, String studentId) {
        Object uid = request.getAttribute("uid");
        return uid != null && uid.equals(studentId);
    }

    /** Students read only their own progress; teachers and admins may follow any student. */
    private static boolean canRead(HttpServletRequest request, String studentId) {
        Object role = request.getAttribute("role");
        return isSelf(request, studentId)
                || (role != null && ("teacher".equalsIgnoreCase(role.toString()) || "admin".equalsIgnoreCase(role.toString())));
    }

    private static ResponseEntity<?> forbidden() {
        return ResponseEntity.status(403).body(Map.of("error", "You can only use your own progress"));
    }

    @PostMapping
    public ResponseEntity<?> createProgress(@RequestBody Progress progress, HttpServletRequest request) {
        try {
            String uid = (String) request.getAttribute("uid");
            if (uid == null) return forbidden();
            // A caller-supplied id could overwrite someone else's record.
            progress.setId(null);
            progress.setStudentId(uid);
            logger.info("Progress creation for student: {}, lesson: {}", progress.getStudentId(), progress.getLessonId());

            String progressId = progressService.createProgress(progress);
            return ResponseEntity.ok(Map.of("success", true, "progressId", progressId));
        } catch (Exception e) {
            logger.error("Error creating progress: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to create progress: " + e.getMessage()));
        }
    }

    @GetMapping("/{progressId}")
    public ResponseEntity<?> getProgress(@PathVariable String progressId, HttpServletRequest request) {
        try {
            Progress progress = progressService.getProgress(progressId);
            if (progress == null) {
                return ResponseEntity.notFound().build();
            }
            if (!canRead(request, progress.getStudentId())) return forbidden();
            return ResponseEntity.ok(progress);
        } catch (Exception e) {
            logger.error("Error getting progress: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to get progress: " + e.getMessage()));
        }
    }

    @GetMapping("/lesson/{studentId}/{lessonId}")
    public ResponseEntity<?> getProgressByLesson(@PathVariable String studentId, @PathVariable String lessonId,
                                                HttpServletRequest request) {
        if (!canRead(request, studentId)) return forbidden();
        try {
            Progress progress = progressService.getProgressByLessonAndStudent(studentId, lessonId);
            if (progress == null) {
                return ResponseEntity.ok(Map.of("completed", false));
            }
            return ResponseEntity.ok(progress);
        } catch (Exception e) {
            logger.error("Error getting progress: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to get progress: " + e.getMessage()));
        }
    }

    @GetMapping("/course/{studentId}/{courseId}")
    public ResponseEntity<?> getCourseProgress(@PathVariable String studentId, @PathVariable String courseId,
                                              @RequestParam(defaultValue = "0") int totalLessons,
                                              HttpServletRequest request) {
        if (!canRead(request, studentId)) return forbidden();
        try {
            List<Progress> progressList = progressService.getProgressByCourse(studentId, courseId);
            List<String> completedLessonIds = progressList.stream()
                    .filter(Progress::isCompleted)
                    .map(Progress::getLessonId)
                    .distinct()
                    .toList();
            long completedCount = completedLessonIds.size();
            
            double percentage = totalLessons > 0 ? (completedCount * 100.0) / totalLessons : 0;
            percentage = Math.round(percentage * 100.0) / 100.0;
            
            return ResponseEntity.ok(Map.of(
                    "studentId", studentId,
                    "courseId", courseId,
                    "totalLessons", totalLessons,
                    "completedLessons", completedCount,
                    "completedLessonIds", completedLessonIds,
                    "progressPercentage", percentage
            ));
        } catch (Exception e) {
            logger.error("Error getting course progress: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to get progress: " + e.getMessage()));
        }
    }

    @PostMapping("/{studentId}/{courseId}/{lessonId}/mark-complete")
    public ResponseEntity<?> markLessonComplete(@PathVariable String studentId,
                                               @PathVariable String courseId,
                                               @PathVariable String lessonId,
                                               HttpServletRequest request) {
        if (!isSelf(request, studentId)) return forbidden();
        try {
            logger.info("Marking lesson complete - student: {}, lesson: {}", studentId, lessonId);
            progressService.markLessonComplete(studentId, courseId, lessonId);
            return ResponseEntity.ok(Map.of("success", true));
        } catch (Exception e) {
            logger.error("Error marking lesson complete: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to mark lesson complete: " + e.getMessage()));
        }
    }

    @PutMapping("/{progressId}")
    public ResponseEntity<?> updateProgress(@PathVariable String progressId, @RequestBody Progress progress,
                                            HttpServletRequest request) {
        try {
            Progress existing = progressService.getProgress(progressId);
            if (existing == null) return ResponseEntity.notFound().build();
            if (!isSelf(request, existing.getStudentId())) return forbidden();
            progress.setId(progressId);
            progress.setStudentId(existing.getStudentId());
            logger.info("Progress update for: {}", progressId);
            progressService.updateProgress(progressId, progress);
            return ResponseEntity.ok(Map.of("success", true));
        } catch (Exception e) {
            logger.error("Error updating progress: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to update progress: " + e.getMessage()));
        }
    }
}
