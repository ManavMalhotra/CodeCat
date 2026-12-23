package app.controller;
import app.model.User;
import app.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping("/health")
    public String health() {
        return "User Service is running 🚀";
    }

    @PostMapping("/users")
    public String createUser(@RequestBody User user, HttpServletRequest request) throws Exception {
        String uid = (String) request.getAttribute("uid");
        if (uid == null) {
            throw new RuntimeException("Unauthorized: UID missing");
        }

        user.setId(uid);

        if ("teacher".equalsIgnoreCase(user.getRole())) {
            throw new RuntimeException("Teachers cannot self register");
        }

        if (user.getRole() == null || user.getRole().isEmpty()) {
            user.setRole("student");
        }

        return userService.createUser(user);
    }

    @GetMapping("/me")
    public User getCurrentUser(HttpServletRequest request) throws Exception {
        String uid = (String) request.getAttribute("uid");
        String email = (String) request.getAttribute("email");
        String name = (String) request.getAttribute("name");

        if (uid == null) {
            throw new RuntimeException("Unauthorized: UID missing");
        }

        return userService.getOrCreateUser(uid, email, name);
    }

    @GetMapping("/users")
    public List<User> getAllUsers() throws Exception {
        return userService.getAllUsers();
    }

    @GetMapping("/users/public/teachers")
    public ResponseEntity<?> getPublicTeachers() {
        try {
            return ResponseEntity.ok(userService.getPublicTeachers());
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Failed to fetch teachers: " + e.getMessage());
        }
    }

    @GetMapping("/users/public/{id}")
    public ResponseEntity<?> getPublicProfile(@PathVariable String id) {
        try {
            Map<String, Object> profile = userService.getPublicProfile(id);
            if (profile == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(profile);
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Failed to fetch public profile: " + e.getMessage());
        }
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<?> getUserById(@PathVariable String id) {
        try {
            User user = userService.getUserById(id);
            if (user == null) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Failed to fetch user: " + e.getMessage());
        }
    }

    @PutMapping("/users/profile")
    public ResponseEntity<?> updateProfile(@RequestBody User profileData, HttpServletRequest request) {
        try {
            String uid = (String) request.getAttribute("uid");
            if (uid == null) {
                return ResponseEntity.status(401).body("Unauthorized: UID missing");
            }
            User updatedUser = userService.updateUserProfile(uid, profileData);
            return ResponseEntity.ok(updatedUser);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Failed to update profile: " + e.getMessage());
        }
    }

    // ==================== ADMIN ENDPOINTS ====================
    @GetMapping("/admin/users")
    public List<User> getAllUsersAdmin() throws Exception {
        return userService.getAllUsers();
    }

    @PutMapping("/admin/user/{id}/block")
    public String blockUser(@PathVariable String id) throws Exception {
        userService.blockUser(id);
        return "User blocked successfully";
    }

    @PutMapping("/admin/user/{id}/unblock")
    public String unblockUser(@PathVariable String id) throws Exception {
        userService.unblockUser(id);
        return "User unblocked successfully";
    }

    @PutMapping("/admin/user/{id}/earnings")
    public ResponseEntity<?> setEarningsDisabled(@PathVariable String id,
                                                 @RequestBody Map<String, Object> body) {
        try {
            boolean disabled = body != null && Boolean.TRUE.equals(body.get("earningsDisabled"));
            userService.setEarningsDisabled(id, disabled);
            return ResponseEntity.ok(Map.of("id", id, "earningsDisabled", disabled));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Failed to update earnings visibility: " + e.getMessage());
        }
    }

    // ==================== CHANGE PASSWORD ====================
    @PostMapping("/users/change-password")
    public ResponseEntity<?> changePassword(@RequestBody Map<String, String> passwordData,
                                           HttpServletRequest request) {
        try {
            String uid = (String) request.getAttribute("uid");
            if (uid == null) {
                return ResponseEntity.status(401).body("Unauthorized: UID missing");
            }

            String oldPassword = passwordData.get("oldPassword");
            String newPassword = passwordData.get("newPassword");

            if (oldPassword == null || newPassword == null) {
                return ResponseEntity.badRequest().body("Old password and new password are required");
            }

            boolean success = userService.changePassword(uid, oldPassword, newPassword);
            
            if (success) {
                return ResponseEntity.ok("Password changed successfully");
            } else {
                return ResponseEntity.badRequest().body("Old password is incorrect");
            }

        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Failed to change password: " + e.getMessage());
        }
    }
}