package app.service;

import app.model.Availability;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.firebase.cloud.FirestoreClient;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class AvailabilityService {

    private static final String COLLECTION = "availability";

    public List<Availability> getAllAvailability() throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        return db.collection(COLLECTION)
                .get()
                .get()
                .getDocuments()
                .stream()
                .map(doc -> {
                    Availability slot = doc.toObject(Availability.class);
                    if (slot != null && (slot.getId() == null || slot.getId().isEmpty())) {
                        slot.setId(doc.getId());
                    }
                    return slot;
                })
                .filter(s -> s != null)
                .toList();
    }

    public List<Availability> getTeacherAvailability(String teacherId) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        return db.collection(COLLECTION)
                .whereEqualTo("teacherId", teacherId)
                .get()
                .get()
                .getDocuments()
                .stream()
                .map(doc -> {
                    Availability slot = doc.toObject(Availability.class);
                    if (slot != null && (slot.getId() == null || slot.getId().isEmpty())) {
                        slot.setId(doc.getId());
                    }
                    return slot;
                })
                .filter(s -> s != null)
                .toList();
    }

    public Availability getSlot(String id) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        DocumentSnapshot doc = db.collection(COLLECTION).document(id).get().get();
        if (!doc.exists()) return null;
        Availability slot = doc.toObject(Availability.class);
        if (slot != null && (slot.getId() == null || slot.getId().isEmpty())) {
            slot.setId(doc.getId());
        }
        return slot;
    }

    public Availability addSlot(Availability slot) throws Exception {
        Firestore db = FirestoreClient.getFirestore();

        if (slot.getId() == null || slot.getId().isEmpty()) {
            slot.setId(UUID.randomUUID().toString());
        }

        if (slot.getStatus() == null || slot.getStatus().isEmpty()) {
            slot.setStatus("available");
        }

        db.collection(COLLECTION)
                .document(slot.getId())
                .set(slot)
                .get();

        return slot;
    }

    public Availability updateSlot(String id, Availability updates) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        Availability existing = getSlot(id);
        if (existing == null) return null;

        if (updates.getDate() != null) existing.setDate(updates.getDate());
        if (updates.getStartTime() != null) existing.setStartTime(updates.getStartTime());
        if (updates.getEndTime() != null) existing.setEndTime(updates.getEndTime());
        if (updates.getStatus() != null) existing.setStatus(updates.getStatus());

        db.collection(COLLECTION).document(id).set(existing).get();
        return existing;
    }

    public void deleteSlot(String id) throws Exception {
        Firestore db = FirestoreClient.getFirestore();
        db.collection(COLLECTION).document(id).delete().get();
    }
}