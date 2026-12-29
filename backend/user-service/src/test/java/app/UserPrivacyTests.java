package app;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.mockStatic;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Map;

import com.google.api.core.ApiFutures;
import com.google.cloud.firestore.CollectionReference;
import com.google.cloud.firestore.DocumentReference;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.SetOptions;
import com.google.firebase.cloud.FirestoreClient;

import app.model.User;
import app.service.UserService;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

class UserPrivacyTests {

    private final DocumentReference doc = mock(DocumentReference.class);

    private interface Action<T> { T run(UserService service) throws Exception; }

    private <T> T withStoredUser(User stored, Action<T> action) throws Exception {
        Firestore db = mock(Firestore.class);
        CollectionReference users = mock(CollectionReference.class);
        DocumentSnapshot snapshot = mock(DocumentSnapshot.class);
        when(db.collection("users")).thenReturn(users);
        when(users.document("u1")).thenReturn(doc);
        when(doc.get()).thenReturn(ApiFutures.immediateFuture(snapshot));
        when(snapshot.toObject(User.class)).thenReturn(stored);
        when(doc.set(any(Object.class))).thenReturn(ApiFutures.immediateFuture(null));
        when(doc.set(any(Map.class), any(SetOptions.class))).thenReturn(ApiFutures.immediateFuture(null));
        try (var f = mockStatic(FirestoreClient.class)) {
            f.when(FirestoreClient::getFirestore).thenReturn(db);
            return action.run(new UserService());
        }
    }

    private static User user(String role) {
        User user = new User("u1", "Sample", "sample@example.com", role);
        user.setPublicProfile(true);
        return user;
    }

    @Test
    void studentProfilesArePrivateEvenWhenStoredAsPublic() throws Exception {
        assertNull(withStoredUser(user("student"), s -> s.getPublicProfile("u1")));
        assertNull(withStoredUser(user(null), s -> s.getPublicProfile("u1")));
    }

    @Test
    void teacherProfilesStayPublic() throws Exception {
        assertNotNull(withStoredUser(user("teacher"), s -> s.getPublicProfile("u1")));
    }

    @Test
    void signUpCreatesAPrivateStudent() throws Exception {
        withStoredUser(null, s -> s.registerStudent("u1", "sample@example.com", " Sample "));
        ArgumentCaptor<Object> saved = ArgumentCaptor.forClass(Object.class);
        verify(doc).set(saved.capture());
        User created = (User) saved.getValue();
        assertEquals("student", created.getRole());
        assertEquals("Sample", created.getName());
        assertFalse(created.getPublicProfile());
    }

    @Test
    void repeatedSignUpOnlyChangesTheName() throws Exception {
        User blocked = user("student");
        blocked.setStatus(User.STATUS_BLOCKED);
        withStoredUser(blocked, s -> s.registerStudent("u1", "sample@example.com", "New name"));
        verify(doc, never()).set(any(Object.class));
        ArgumentCaptor<Map<String, Object>> saved = ArgumentCaptor.captor();
        verify(doc).set(saved.capture(), any(SetOptions.class));
        assertEquals(Map.of("name", "New name"), saved.getValue());
    }
}
