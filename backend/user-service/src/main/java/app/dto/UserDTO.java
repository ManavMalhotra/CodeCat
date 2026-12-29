package app.dto;

public class UserDTO {
    private String id;
    private String name;
    private String email;
    private String role;
    private String status; // active or blocked
    private String bio;
    private String skills;
    private String experience;
    private String avatarUrl;
    private String timezone;
    private Boolean earningsDisabled;
    private Boolean publicProfile;

    public UserDTO() {}

    public UserDTO(String id, String name, String email, String role, String status) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;
        this.status = status;
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }

    public String getSkills() { return skills; }
    public void setSkills(String skills) { this.skills = skills; }

    public String getExperience() { return experience; }
    public void setExperience(String experience) { this.experience = experience; }

    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }

    public String getTimezone() { return timezone; }
    public void setTimezone(String timezone) { this.timezone = timezone; }

    public Boolean getEarningsDisabled() { return earningsDisabled; }
    public void setEarningsDisabled(Boolean earningsDisabled) { this.earningsDisabled = earningsDisabled; }

    public Boolean getPublicProfile() { return publicProfile; }
    public void setPublicProfile(Boolean publicProfile) { this.publicProfile = publicProfile; }
}
