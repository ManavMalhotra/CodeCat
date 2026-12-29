package app.controller;
import app.model.ClassEntity;
import app.service.ClassService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ClassController {

    @Autowired
    private ClassService classService;

    private boolean isAdmin(HttpServletRequest request) {
        Object role = request.getAttribute("role");
        return role != null && "admin".equalsIgnoreCase(role.toString());
    }

    /** Admins manage any class; teachers manage classes they teach or that belong to their courses. */
    private boolean canManage(HttpServletRequest request, ClassEntity cls) throws Exception {
        if (isAdmin(request)) return true;
        Object role = request.getAttribute("role");
        String uid = (String) request.getAttribute("uid");
        if (uid == null || role == null || !"teacher".equalsIgnoreCase(role.toString())) return false;
        return uid.equals(cls.getTeacherId()) || classService.teachesCourse(uid, cls.getCourseId());
    }

    /** The teacherId on a new class comes from the caller, so only course ownership counts for it. */
    private boolean canCreate(HttpServletRequest request, ClassEntity cls) throws Exception {
        if (cls.getCourseId() == null || cls.getCourseId().isBlank()) return canManage(request, cls);
        ClassEntity courseOnly = new ClassEntity();
        courseOnly.setCourseId(cls.getCourseId());
        return canManage(request, courseOnly);
    }

    private ResponseEntity<?> denyUnlessCanManage(HttpServletRequest request, String classId) throws Exception {
        ClassEntity existing = classService.getClassById(classId);
        if (existing == null) return ResponseEntity.notFound().build();
        return canManage(request, existing) ? null : notYourClass();
    }

    private static ResponseEntity<?> notYourClass() {
        return ResponseEntity.status(403).body("Only an admin or the class's teacher can do this");
    }

    @GetMapping("/health")
    public String health() {
        return "Class Service running";
    }

    // All classes (Admin calendar & class register)
    @GetMapping("/classes")
    public ResponseEntity<?> getAllClasses(HttpServletRequest request) {
        try {
            if (!isAdmin(request)) {
                return ResponseEntity.status(403).body("Admin access required");
            }
            return ResponseEntity.ok(classService.getAllClasses());
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error fetching classes");
        }
    }

    // 🔥 STUDENT CLASSES
    @GetMapping("/classes/student")
    public ResponseEntity<?> getStudentClasses(HttpServletRequest request) {
        try {
            String uid = (String) request.getAttribute("uid");

            if (uid == null) {
                return ResponseEntity.status(401).body("Unauthorized");
            }

            return ResponseEntity.ok(classService.getStudentClasses(uid));

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error fetching classes");
        }
    }

    // 🔥 TEACHER CLASSES
    @GetMapping("/classes/teacher")
    public ResponseEntity<?> getTeacherClasses(HttpServletRequest request) {
        try {
            String uid = (String) request.getAttribute("uid");

            if (uid == null) {
                return ResponseEntity.status(401).body("Unauthorized");
            }

            return ResponseEntity.ok(classService.getTeacherClasses(uid));

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error fetching classes");
        }
    }
    // ✅ Yeh add karo ClassController.java mein
@GetMapping("/classes/course/{courseId}")
public ResponseEntity<?> getClassesByCourse(@PathVariable String courseId) {
    try {
        return ResponseEntity.ok(classService.getClassesByCourse(courseId));
    } catch (Exception e) {
        return ResponseEntity.status(500).body("Error fetching classes");
    }
}

// ✅ Create class endpoint bhi add karo
@PostMapping("/classes")
public ResponseEntity<?> createClass(@RequestBody ClassEntity classEntity,
                                      HttpServletRequest request) {
    try {
        String uid = (String) request.getAttribute("uid");
        if (uid == null) return ResponseEntity.status(401).body("Unauthorized");
        
        if (!canCreate(request, classEntity)) return notYourClass();
        ClassEntity created = classService.createClass(classEntity);
        return ResponseEntity.ok(created);
    } catch (Exception e) {
        return ResponseEntity.status(500).body("Error: " + e.getMessage());
    }
}

// ✅ Delete class endpoint
@DeleteMapping("/classes/{id}")
public ResponseEntity<?> deleteClass(@PathVariable String id, HttpServletRequest request) {
    try {
        ResponseEntity<?> denied = denyUnlessCanManage(request, id);
        if (denied != null) return denied;
        classService.deleteClass(id);
        return ResponseEntity.ok("Class deleted");
    } catch (Exception e) {
        return ResponseEntity.status(500).body("Error deleting class");
    }
}

@PutMapping("/classes/{id}")
public ResponseEntity<?> updateClass(@PathVariable String id,
                                     @RequestBody ClassEntity updatedClass,
                                     HttpServletRequest request) {
    try {
        String uid = (String) request.getAttribute("uid");
        if (uid == null) return ResponseEntity.status(401).body("Unauthorized");
        ResponseEntity<?> denied = denyUnlessCanManage(request, id);
        if (denied != null) return denied;
        ClassEntity updated = classService.updateClass(id, updatedClass);
        if (updated == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(updated);
    } catch (Exception e) {
        return ResponseEntity.status(500).body("Error: " + e.getMessage());
    }
}

@PostMapping("/classes/{id}/cancel")
public ResponseEntity<?> cancelClass(@PathVariable String id,
                                     @RequestBody(required = false) Map<String, String> body,
                                     HttpServletRequest request) {
    try {
        String uid = (String) request.getAttribute("uid");
        if (uid == null) return ResponseEntity.status(401).body("Unauthorized");
        ResponseEntity<?> denied = denyUnlessCanManage(request, id);
        if (denied != null) return denied;
        String reason = body != null ? body.get("reason") : null;
        ClassEntity cancelled = classService.cancelClass(id, reason);
        if (cancelled == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(cancelled);
    } catch (Exception e) {
        return ResponseEntity.status(500).body("Error cancelling class");
    }
}

@PutMapping("/classes/{id}/reschedule")
public ResponseEntity<?> rescheduleClass(@PathVariable String id, 
                                          @RequestBody ClassEntity updatedClass,
                                          HttpServletRequest request) {
    try {
        ResponseEntity<?> denied = denyUnlessCanManage(request, id);
        if (denied != null) return denied;
        ClassEntity updated = classService.rescheduleClass(id, updatedClass);
        return ResponseEntity.ok(updated);
    } catch (Exception e) {
        return ResponseEntity.status(500).body("Error: " + e.getMessage());
    }
}
}