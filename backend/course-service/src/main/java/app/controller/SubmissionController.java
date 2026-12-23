package app.controller;

import app.model.Submission;
import app.service.SubmissionService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/submissions")
public class SubmissionController {

    @Autowired
    private SubmissionService submissionService;

    // ✅ Student submission kare
    @PostMapping
    public ResponseEntity<?> createSubmission(@RequestBody Submission submission,
                                               HttpServletRequest request) {
        try {
            String uid = (String) request.getAttribute("uid");
            if (uid == null) return ResponseEntity.status(401).body("Unauthorized");

            // ✅ Duplicate check
            if (submissionService.isAlreadySubmitted(
                    submission.getAssignmentId(), uid)) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Already submitted!"));
            }

            submission.setStudentId(uid);
            Submission saved = submissionService.createSubmission(submission);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // ✅ Teacher/Admin submissions dekhe
    @GetMapping("/assignment/{assignmentId}")
    public ResponseEntity<?> getByAssignment(@PathVariable String assignmentId) {
        try {
            List<Submission> submissions = 
                submissionService.getSubmissionsByAssignment(assignmentId);
            return ResponseEntity.ok(submissions);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // Teacher/Admin reviews or grades a submission
    @PutMapping("/{id}")
    public ResponseEntity<?> reviewSubmission(@PathVariable String id,
                                              @RequestBody Map<String, Object> body,
                                              HttpServletRequest request) {
        try {
            String uid = (String) request.getAttribute("uid");
            if (uid == null) return ResponseEntity.status(401).body("Unauthorized");
            Object roleObj = request.getAttribute("role");
            String role = roleObj != null ? roleObj.toString() : "";
            if (!"teacher".equalsIgnoreCase(role) && !"admin".equalsIgnoreCase(role)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "Only teachers or admins can review submissions"));
            }

            String status = body.get("status") != null ? body.get("status").toString() : null;
            String feedback = body.get("feedback") != null ? body.get("feedback").toString() : null;
            Integer grade = null;
            if (body.get("grade") instanceof Number num) {
                grade = num.intValue();
            } else if (body.get("grade") instanceof String s && !s.isBlank()) {
                grade = Integer.parseInt(s.trim());
            }

            Submission updated = submissionService.reviewSubmission(id, status, feedback, grade);
            if (updated == null) return ResponseEntity.notFound().build();
            return ResponseEntity.ok(updated);
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Grade must be a number"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // ✅ Student apni submissions dekhe
    @GetMapping("/my")
    public ResponseEntity<?> getMySubmissions(HttpServletRequest request) {
        try {
            String uid = (String) request.getAttribute("uid");
            if (uid == null) return ResponseEntity.status(401).body("Unauthorized");

            List<Submission> submissions = 
                submissionService.getSubmissionsByStudent(uid);
            return ResponseEntity.ok(submissions);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", e.getMessage()));
        }
    }
}