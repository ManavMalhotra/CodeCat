package app.service;

import app.model.Notification;
import com.google.cloud.firestore.DocumentReference;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.QueryDocumentSnapshot;
import com.google.cloud.firestore.WriteBatch;
import com.google.firebase.cloud.FirestoreClient;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
public class NotificationService {

    private static final String COLLECTION = "notifications";
    private static final int MAX_RESULTS = 30;

    public Notification create(String userId, String type, String title,
                               String message, String link, String classId) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        String id = "ntf_" + UUID.randomUUID();
        Notification notification = new Notification(id, userId, type, title, message, link, classId);
        db.collection(COLLECTION).document(id).set(notification).get();
        return notification;
    }

    public List<Notification> getForUser(String userId) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        List<QueryDocumentSnapshot> docs = db.collection(COLLECTION)
                .whereEqualTo("userId", userId)
                .get()
                .get()
                .getDocuments();

        // Sort in memory to avoid a composite index requirement on (userId, createdAt).
        return docs.stream()
                .map(doc -> {
                    Notification n = doc.toObject(Notification.class);
                    if (n != null && (n.getId() == null || n.getId().isEmpty())) {
                        n.setId(doc.getId());
                    }
                    return n;
                })
                .filter(n -> n != null)
                .sorted(Comparator.comparingLong(Notification::getCreatedAt).reversed())
                .limit(MAX_RESULTS)
                .toList();
    }

    public boolean markRead(String notificationId, String userId) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        DocumentReference ref = db.collection(COLLECTION).document(notificationId);
        DocumentSnapshot doc = ref.get().get();
        if (!doc.exists()) return false;
        String owner = doc.getString("userId");
        if (owner == null || !owner.equals(userId)) return false;
        ref.update("read", true).get();
        return true;
    }

    public int markAllRead(String userId) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        List<QueryDocumentSnapshot> docs = db.collection(COLLECTION)
                .whereEqualTo("userId", userId)
                .whereEqualTo("read", false)
                .get()
                .get()
                .getDocuments();

        int count = 0;
        WriteBatch batch = db.batch();
        int batchOps = 0;
        for (QueryDocumentSnapshot doc : docs) {
            batch.update(doc.getReference(), "read", true);
            batchOps++;
            count++;
            if (batchOps >= 450) {
                batch.commit().get();
                batch = db.batch();
                batchOps = 0;
            }
        }
        if (batchOps > 0) {
            batch.commit().get();
        }
        return count;
    }
}
