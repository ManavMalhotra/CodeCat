package app.service;

import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.QueryDocumentSnapshot;
import com.google.firebase.cloud.FirestoreClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AnalyticsService {

    private static final Logger logger = LoggerFactory.getLogger(AnalyticsService.class);
    private static final long CACHE_TTL_MS = 2 * 60 * 1000L;

    private record CachedAnalytics(Map<String, Object> data, long fetchedAt) {}
    private volatile CachedAnalytics cache;

    public Map<String, Object> getAdminAnalytics() {
        long now = System.currentTimeMillis();
        CachedAnalytics snapshot = cache;
        if (snapshot != null && (now - snapshot.fetchedAt()) < CACHE_TTL_MS) {
            return snapshot.data();
        }
        Map<String, Object> analytics = new HashMap<>();
        int totalUsers = 0;
        int activeStudents = 0;
        int activeTeachers = 0;
        int totalCourses = 0;
        int totalEnrollments = 0;
        int totalClasses = 0;
        int completedClasses = 0;
        double totalRevenue = 0.0;
        double totalPaidToTeachers = 0.0;

        try {
            Firestore db = FirestoreClient.getFirestore();

            List<QueryDocumentSnapshot> users = db.collection("users").get().get().getDocuments();
            totalUsers = users.size();
            for (QueryDocumentSnapshot d : users) {
                String role = d.getString("role");
                String status = d.getString("status");
                boolean isBlocked = "blocked".equalsIgnoreCase(status);
                if (!isBlocked && "student".equalsIgnoreCase(role)) activeStudents++;
                if (!isBlocked && "teacher".equalsIgnoreCase(role)) activeTeachers++;
            }

            totalCourses = db.collection("courses").get().get().getDocuments().size();
            totalEnrollments = db.collection("enrollments").get().get().getDocuments().size();

            List<QueryDocumentSnapshot> classes = db.collection("classes").get().get().getDocuments();
            totalClasses = classes.size();
            for (QueryDocumentSnapshot d : classes) {
                if ("completed".equalsIgnoreCase(d.getString("status"))) completedClasses++;
            }

            List<QueryDocumentSnapshot> txns = db.collection("transactions").get().get().getDocuments();
            for (QueryDocumentSnapshot d : txns) {
                Object amt = d.get("amount");
                if (amt instanceof Number n) totalRevenue += n.doubleValue();
            }

            List<QueryDocumentSnapshot> payouts = db.collection("teacher_payouts").get().get().getDocuments();
            for (QueryDocumentSnapshot d : payouts) {
                Object amt = d.get("amount");
                if (amt instanceof Number n) totalPaidToTeachers += n.doubleValue();
            }
        } catch (Exception e) {
            logger.error("Failed to compute analytics from Firestore: {}", e.getMessage());
        }

        double completionRate = totalClasses > 0
                ? Math.round((completedClasses * 1000.0) / totalClasses) / 10.0
                : 0.0;

        analytics.put("totalUsers", totalUsers);
        analytics.put("activeStudents", activeStudents);
        analytics.put("activeTeachers", activeTeachers);
        analytics.put("totalCourses", totalCourses);
        analytics.put("totalEnrollments", totalEnrollments);
        analytics.put("totalClasses", totalClasses);
        analytics.put("completedClasses", completedClasses);
        analytics.put("completionRate", completionRate);
        analytics.put("totalRevenue", Math.round(totalRevenue * 100.0) / 100.0);
        analytics.put("totalPaidToTeachers", Math.round(totalPaidToTeachers * 100.0) / 100.0);

        Map<String, Object> immutable = Map.copyOf(analytics);
        cache = new CachedAnalytics(immutable, now);
        return immutable;
    }
}
