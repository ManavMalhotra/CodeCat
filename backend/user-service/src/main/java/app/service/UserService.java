package app.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.google.cloud.firestore.Firestore;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.UserRecord;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.cloud.FirestoreClient;

import app.model.User;
import app.dto.UserDTO;

@Service
public class UserService {

    private static final String COLLECTION_NAME = "users";
    @Autowired
    private EmailService emailService;
 // ==================== GET ALL USERS ====================
    public List<User> getAllUsers() throws Exception {
        Firestore db = FirestoreClient.getFirestore();

        List<User> users = new ArrayList<>();

        db.collection(COLLECTION_NAME)
                .get()
                .get()
                .getDocuments()
                .forEach(doc -> {
                    User user = doc.toObject(User.class);
                    users.add(user);
                });

        return users;
    }
    
    // ==================== REGISTER STUDENT ====================
    /** Repeat calls only fill in the name, so they cannot change a role or lift a block. */
    public String registerStudent(String uid, String email, String name) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        String cleanName = name != null ? name.trim() : "";

        if (getUserById(uid) != null) {
            if (!cleanName.isEmpty()) {
                db.collection(COLLECTION_NAME)
                        .document(uid)
                        .set(Map.of("name", cleanName), com.google.cloud.firestore.SetOptions.merge())
                        .get();
            }
        } else {
            User student = new User(uid, cleanName, email != null ? email : "", User.ROLE_STUDENT);
            student.setPublicProfile(false);
            db.collection(COLLECTION_NAME).document(uid).set(student).get();
        }

        return "User created successfully";
    }

    // ==================== GET USER BY ID ====================

    public User getUserById(String id) throws Exception {
        Firestore db = FirestoreClient.getFirestore();

        return db.collection(COLLECTION_NAME)
                .document(id)
                .get()
                .get()
                .toObject(User.class);
    }


    // ==================== GET OR CREATE USER ====================
   // ✅ FIXED: getOrCreateUser method
public User getOrCreateUser(String uid, String email, String name) throws Exception {

    Firestore db = FirestoreClient.getFirestore();

    User user = db.collection(COLLECTION_NAME)
            .document(uid)
            .get()
            .get()
            .toObject(User.class);

    if (user != null) {
        return user;
    }

    // 🔥 create new user with actual data
    User newUser = new User();
    newUser.setId(uid);
    newUser.setName(name != null && !name.isEmpty() ? name : "");
    newUser.setEmail(email != null && !email.isEmpty() ? email : "");  // ✅ actual email

   
        newUser.setRole(User.ROLE_STUDENT);
        newUser.setPublicProfile(false);
    

    db.collection(COLLECTION_NAME)
            .document(uid)
            .set(newUser)
            .get();

    return newUser;
}

    // ==================== 🔥 NEW: CREATE TEACHER WITH FIREBASE AUTH (PASSWORD RESET LINK) ====================
    public User createTeacherWithAuth(User user) throws Exception {

        // Validate input
        if (user.getEmail() == null || user.getEmail().isEmpty()) {
            throw new IllegalArgumentException("Email is required to create a teacher account");
        }

        // 🔥 Create user WITHOUT password
        UserRecord.CreateRequest request = new UserRecord.CreateRequest()
                .setEmail(user.getEmail());

        UserRecord userRecord;
        try {
            userRecord = FirebaseAuth.getInstance().createUser(request);

            // 🔥 Send reset password link
            String link = FirebaseAuth.getInstance()
                    .generatePasswordResetLink(user.getEmail());

            // ✅ Send welcome email with reset link
            try {
                emailService.sendTeacherWelcomeEmail(user.getEmail(), link);
            } catch (Exception e) {
                System.err.println("Warning: Failed to send welcome email: " + e.getMessage());
            }

        } catch (FirebaseAuthException fae) {
            // If email already exists, recover existing user instead of failing
            if (fae.getMessage() != null && fae.getMessage().contains("EMAIL_EXISTS")) {
                UserRecord existing = FirebaseAuth.getInstance().getUserByEmail(user.getEmail());
                userRecord = existing;
            } else {
                throw fae;
            }
        }

        // 🔥 Save in Firestore (ensure idempotent)
        user.setId(userRecord.getUid());
        user.setRole("teacher");

        Firestore db = FirestoreClient.getFirestore();

        // Create or update the Firestore document so repeat requests are idempotent
        db.collection("users").document(user.getId()).set(user).get();

        return user;
    }

    // ==================== 🔥 NEW: CREATE TEACHER WITH PASSWORD ====================
    public User createTeacherWithPassword(User user, String password) throws Exception {

        // Validate input
        if (user.getEmail() == null || user.getEmail().isEmpty()) {
            throw new IllegalArgumentException("Email is required to create a teacher account");
        }

        if (password == null || password.isEmpty() || password.length() < 8) {
            throw new IllegalArgumentException("Password must be at least 8 characters long");
        }

        // 🔥 Create user WITH password in Firebase
        UserRecord.CreateRequest request = new UserRecord.CreateRequest()
                .setEmail(user.getEmail())
                .setPassword(password)
                .setDisplayName(user.getName());

        UserRecord userRecord;
        try {
            userRecord = FirebaseAuth.getInstance().createUser(request);

            // ✅ Send welcome email (no reset link needed since teacher set password)
            try {
                emailService.sendTeacherAccountCreatedEmail(user.getEmail(), user.getName());
            } catch (Exception e) {
                System.err.println("Warning: Failed to send welcome email: " + e.getMessage());
            }

        } catch (FirebaseAuthException fae) {
            if (fae.getMessage() != null && fae.getMessage().contains("EMAIL_EXISTS")) {
                // Recover existing user and ensure password is set
                userRecord = FirebaseAuth.getInstance().getUserByEmail(user.getEmail());
                try {
                    // update password on existing account so login works
                    FirebaseAuth.getInstance().updateUser(
                        new com.google.firebase.auth.UserRecord.UpdateRequest(userRecord.getUid())
                            .setPassword(password)
                            .setDisplayName(user.getName())
                    );
                    // refresh userRecord after update
                    userRecord = FirebaseAuth.getInstance().getUser(userRecord.getUid());
                } catch (Exception updEx) {
                    System.err.println("Warning: Failed to update existing Firebase user password: " + updEx.getMessage());
                }
            } else {
                throw fae;
            }
        }

        // 🔥 Save in Firestore (idempotent)
        user.setId(userRecord.getUid());
        user.setRole("teacher");

        Firestore db = FirestoreClient.getFirestore();

        db.collection("users").document(user.getId()).set(user).get();

        return user;
    }
 // ================== BLOCK USER ==================
    public void blockUser(String id) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        
        // Use a Map to update only the status field
        Map<String, Object> updates = new java.util.HashMap<>();
        updates.put("status", User.STATUS_BLOCKED);
        
        db.collection(COLLECTION_NAME)
                .document(id)
                .set(updates, com.google.cloud.firestore.SetOptions.merge())
                .get();
    }
   //=======================UNBLOCK USER ==================
    public void unblockUser(String id) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        
        // Use a Map to update only the status field
        Map<String, Object> updates = new java.util.HashMap<>();
        updates.put("status", User.STATUS_ACTIVE);

        db.collection("users")
            .document(id)
            .set(updates, com.google.cloud.firestore.SetOptions.merge())
            .get();
    }

    // ==================== UPDATE USER PROFILE ====================
    public User updateUserProfile(String uid, User profileData) throws Exception {
        Firestore db = FirestoreClient.getFirestore();

        User existingUser = db.collection("users")
                .document(uid)
                .get()
                .get()
                .toObject(User.class);

        if (existingUser == null) {
            throw new IllegalArgumentException("User not found");
        }

        // Update only allowed fields
        if (profileData.getName() != null && !profileData.getName().trim().isEmpty()) {
            existingUser.setName(profileData.getName().trim());
        }
        if (profileData.getPhone() != null) {
            existingUser.setPhone(profileData.getPhone().trim());
        }
        if (profileData.getBio() != null) {
            existingUser.setBio(profileData.getBio().trim());
        }
        if (profileData.getSkills() != null) {
            existingUser.setSkills(profileData.getSkills().trim());
        }
        if (profileData.getExperience() != null) {
            existingUser.setExperience(profileData.getExperience().trim());
        }
        if (profileData.getPublicProfile() != null) {
            existingUser.setPublicProfile(profileData.getPublicProfile());
        }
        if (profileData.getTimezone() != null) {
            String tz = profileData.getTimezone().trim();
            if (tz.isEmpty()) {
                existingUser.setTimezone(null);
            } else {
                try {
                    java.time.ZoneId.of(tz);
                } catch (Exception e) {
                    throw new IllegalArgumentException("Invalid timezone: " + tz);
                }
                existingUser.setTimezone(tz);
            }
        }
        if (profileData.getAvatarUrl() != null) {
            String trimmedUrl = profileData.getAvatarUrl().trim();
            if (!trimmedUrl.isEmpty()) {
                boolean isHttp = (trimmedUrl.startsWith("https://") || trimmedUrl.startsWith("http://"))
                        && trimmedUrl.length() <= 1000;
                boolean isLocalPreset = trimmedUrl.matches("^/images/avatars/[a-z0-9_-]+\\.svg$");
                boolean isSafeDataImage = trimmedUrl.matches("^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$")
                        && trimmedUrl.length() <= 120_000;
                if (!isHttp && !isLocalPreset && !isSafeDataImage) {
                    throw new IllegalArgumentException(
                            "Avatar must be an http(s) URL, preset avatar, or compressed PNG/JPEG/WebP image under 90 KB");
                }
                existingUser.setAvatarUrl(trimmedUrl);
            } else {
                existingUser.setAvatarUrl(null);
            }
        }

        db.collection("users")
                .document(uid)
                .set(existingUser)
                .get();

        return existingUser;
    }

    // ==================== SET EARNINGS VISIBILITY ====================
    public void setEarningsDisabled(String id, boolean disabled) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        Map<String, Object> updates = new java.util.HashMap<>();
        updates.put("earningsDisabled", disabled);
        db.collection(COLLECTION_NAME)
                .document(id)
                .set(updates, com.google.cloud.firestore.SetOptions.merge())
                .get();
    }

    // ==================== PUBLIC PROFILE (NO PII) ====================
    /**
     * Students are children, so their profiles are never public. The stored flag is ignored for
     * them because it used to default to true and does not show that anyone chose to share.
     */
    static boolean isProfilePublic(User user) {
        String role = user.getRole();
        if (role == null || role.isBlank() || User.ROLE_STUDENT.equalsIgnoreCase(role)) {
            return false;
        }
        return !Boolean.FALSE.equals(user.getPublicProfile());
    }

    private Map<String, Object> toPublicProjection(User user) {
        Map<String, Object> data = new java.util.LinkedHashMap<>();
        data.put("id", user.getId());
        data.put("name", user.getName() != null ? user.getName() : "");
        data.put("role", user.getRole() != null ? user.getRole() : User.ROLE_STUDENT);
        data.put("bio", user.getBio() != null ? user.getBio() : "");
        data.put("skills", user.getSkills() != null ? user.getSkills() : "");
        data.put("experience", user.getExperience() != null ? user.getExperience() : "");
        data.put("avatarUrl", user.getAvatarUrl() != null ? user.getAvatarUrl() : "");
        data.put("createdAt", user.getCreatedAt());
        return data;
    }

    public Map<String, Object> getPublicProfile(String id) throws Exception {
        User user = getUserById(id);
        if (user == null) {
            return null;
        }
        if (User.STATUS_BLOCKED.equalsIgnoreCase(user.getStatus())) {
            return null;
        }
        if (!isProfilePublic(user)) {
            return null;
        }
        if (user.getId() == null || user.getId().isEmpty()) {
            user.setId(id);
        }
        return toPublicProjection(user);
    }

    public List<Map<String, Object>> getPublicTeachers() throws Exception {
        List<User> users = getAllUsers();
        List<Map<String, Object>> result = new ArrayList<>();
        for (User user : users) {
            if (user == null) continue;
            if (!User.ROLE_TEACHER.equalsIgnoreCase(user.getRole())) continue;
            if (User.STATUS_BLOCKED.equalsIgnoreCase(user.getStatus())) continue;
            if (!isProfilePublic(user)) continue;
            result.add(toPublicProjection(user));
        }
        return result;
    }

    // ==================== GET ALL USERS AS DTO ====================
    public List<UserDTO> getAllUsersAsDTO() throws Exception {
        List<User> users = getAllUsers();
        List<UserDTO> userDTOs = new ArrayList<>();
        
        for (User user : users) {
            UserDTO dto = new UserDTO();
            dto.setId(user.getId());
            dto.setName(user.getName());
            dto.setEmail(user.getEmail());
            dto.setRole(user.getRole());
            dto.setStatus(user.getStatus() != null ? user.getStatus() : "active");
            dto.setBio(user.getBio());
            dto.setSkills(user.getSkills());
            dto.setExperience(user.getExperience());
            dto.setAvatarUrl(user.getAvatarUrl());
            dto.setTimezone(user.getTimezone());
            dto.setEarningsDisabled(Boolean.TRUE.equals(user.getEarningsDisabled()));
            dto.setPublicProfile(isProfilePublic(user));
            userDTOs.add(dto);
        }
        
        return userDTOs;
    }
}