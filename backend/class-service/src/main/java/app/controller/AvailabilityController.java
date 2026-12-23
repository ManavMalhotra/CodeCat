package app.controller;

import app.model.Availability;
import app.service.AvailabilityService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class AvailabilityController {

    @Autowired
    private AvailabilityService availabilityService;

    private boolean isAdmin(HttpServletRequest request) {
        Object role = request.getAttribute("role");
        return role != null && "admin".equalsIgnoreCase(role.toString());
    }

    // All availability slots (used by Admin calendar matrix)
    @GetMapping("/availability")
    public ResponseEntity<?> getAllAvailability(HttpServletRequest request) {
        try {
            if (!isAdmin(request)) {
                return ResponseEntity.status(403).body("Admin access required");
            }
            return ResponseEntity.ok(availabilityService.getAllAvailability());
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error fetching availability");
        }
    }

    // GET availability for a teacher
    @GetMapping("/availability/{teacherId}")
    public ResponseEntity<?> getAvailability(@PathVariable String teacherId) {
        try {
            List<Availability> slots = availabilityService.getTeacherAvailability(teacherId);
            return ResponseEntity.ok(slots);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error fetching availability");
        }
    }

    // ADD slot (teachers manage their own; admins may manage any teacher's)
    @PostMapping("/availability")
    public ResponseEntity<?> addSlot(@RequestBody Availability slot,
                                     HttpServletRequest request) {
        try {
            String uid = (String) request.getAttribute("uid");
            if (uid == null) {
                return ResponseEntity.status(401).body("Unauthorized");
            }

            if (isAdmin(request) && slot.getTeacherId() != null && !slot.getTeacherId().isBlank()) {
                // Admin explicitly assigning slot to a teacher
            } else {
                slot.setTeacherId(uid);
            }

            return ResponseEntity.ok(availabilityService.addSlot(slot));
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error adding slot");
        }
    }

    // UPDATE slot
    @PutMapping("/availability/{id}")
    public ResponseEntity<?> updateSlot(@PathVariable String id,
                                        @RequestBody Availability updates,
                                        HttpServletRequest request) {
        try {
            String uid = (String) request.getAttribute("uid");
            if (uid == null) {
                return ResponseEntity.status(401).body("Unauthorized");
            }
            Availability existing = availabilityService.getSlot(id);
            if (existing == null) {
                return ResponseEntity.notFound().build();
            }
            if (!isAdmin(request) && !uid.equals(existing.getTeacherId())) {
                return ResponseEntity.status(403).body("Forbidden");
            }
            return ResponseEntity.ok(availabilityService.updateSlot(id, updates));
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error updating slot");
        }
    }

    // DELETE slot
    @DeleteMapping("/availability/{id}")
    public ResponseEntity<?> deleteSlot(@PathVariable String id,
                                        HttpServletRequest request) {
        try {
            String uid = (String) request.getAttribute("uid");
            if (uid == null) {
                return ResponseEntity.status(401).body("Unauthorized");
            }
            Availability existing = availabilityService.getSlot(id);
            if (existing == null) {
                return ResponseEntity.notFound().build();
            }
            if (!isAdmin(request) && !uid.equals(existing.getTeacherId())) {
                return ResponseEntity.status(403).body("Forbidden");
            }
            availabilityService.deleteSlot(id);
            return ResponseEntity.ok("Slot deleted");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error deleting slot");
        }
    }
}