package app.model;

public class Notification {

    private String id;
    private String userId;
    private String type; // class_scheduled, class_rescheduled, class_cancelled
    private String title;
    private String message;
    private String link;
    private String classId;
    private boolean read;
    private long createdAt;

    public Notification() {
        this.createdAt = System.currentTimeMillis();
    }

    public Notification(String id, String userId, String type, String title,
                        String message, String link, String classId) {
        this.id = id;
        this.userId = userId;
        this.type = type;
        this.title = title;
        this.message = message;
        this.link = link;
        this.classId = classId;
        this.read = false;
        this.createdAt = System.currentTimeMillis();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getLink() { return link; }
    public void setLink(String link) { this.link = link; }

    public String getClassId() { return classId; }
    public void setClassId(String classId) { this.classId = classId; }

    public boolean isRead() { return read; }
    public void setRead(boolean read) { this.read = read; }

    public long getCreatedAt() { return createdAt; }
    public void setCreatedAt(long createdAt) { this.createdAt = createdAt; }
}
