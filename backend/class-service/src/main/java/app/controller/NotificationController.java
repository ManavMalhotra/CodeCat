package app.controller;

import app.service.NotificationService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @GetMapping
    public ResponseEntity<?> getMyNotifications(HttpServletRequest request) {
        String uid = (String) request.getAttribute("uid");
        if (uid == null) return ResponseEntity.status(401).body("Unauthorized");
        try {
            return ResponseEntity.ok(notificationService.getForUser(uid));
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error fetching notifications");
        }
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<?> markRead(@PathVariable String id, HttpServletRequest request) {
        String uid = (String) request.getAttribute("uid");
        if (uid == null) return ResponseEntity.status(401).body("Unauthorized");
        try {
            boolean ok = notificationService.markRead(id, uid);
            if (!ok) return ResponseEntity.notFound().build();
            return ResponseEntity.ok(Map.of("id", id, "read", true));
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error updating notification");
        }
    }

    @PutMapping("/read-all")
    public ResponseEntity<?> markAllRead(HttpServletRequest request) {
        String uid = (String) request.getAttribute("uid");
        if (uid == null) return ResponseEntity.status(401).body("Unauthorized");
        try {
            int updated = notificationService.markAllRead(uid);
            return ResponseEntity.ok(Map.of("updated", updated));
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error updating notifications");
        }
    }
}
