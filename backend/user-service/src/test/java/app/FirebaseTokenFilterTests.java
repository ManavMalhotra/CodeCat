package app;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.RETURNS_DEEP_STUBS;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.mockStatic;
import static org.mockito.Mockito.when;

import com.google.api.core.ApiFutures;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseToken;
import com.google.firebase.cloud.FirestoreClient;

import app.filter.FirebaseTokenFilter;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

class FirebaseTokenFilterTests {

    @ParameterizedTest
    @CsvSource({
        "POST, /api/teacher-requests,            ,        active,  200",
        "POST, /api/teacher-requests/r1/approve, ,        active,  401",
        "POST, /api/teacher-requests/r1/approve, student, active,  403",
        "PUT,  /api/teacher-requests/r1/reject,  teacher, active,  403",
        "GET,  /api/teacher-requests,            student, active,  403",
        "POST, /api/teacher-requests/r1/approve, admin,   active,  200",
        "POST, /admin/create-teacher,            ,        active,  401",
        "POST, /admin/create-teacher,            student, active,  403",
        "GET,  /api/admin/users,                 ,        active,  401",
        "GET,  /api/admin/users,                 admin,   active,  200",
        "GET,  /api/admin/users,                 admin,   BLOCKED, 403",
        "GET,  /api/users,                       student, active,  403",
        "HEAD, /api/users,                       student, active,  403",
        "POST, /api/users,                       student, active,  200",
        "GET,  /api/me,                          student, active,  200",
        "GET,  /api/me,                          ,        active,  401",
        "GET,  /api/users/public/t1,             ,        active,  200",
    })
    void enforcesRoles(String method, String path, String role, String status, int expected) throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest(method, path);
        request.setServletPath(path);
        request.addHeader("X-Internal-Call", "true");
        if (role != null) request.addHeader("Authorization", "Bearer token");
        MockHttpServletResponse response = new MockHttpServletResponse();
        MockFilterChain chain = new MockFilterChain();

        FirebaseAuth auth = mock(FirebaseAuth.class);
        FirebaseToken token = mock(FirebaseToken.class);
        when(token.getUid()).thenReturn("u1");
        when(auth.verifyIdToken("token")).thenReturn(token);
        DocumentSnapshot user = mock(DocumentSnapshot.class);
        when(user.exists()).thenReturn(true);
        when(user.getString("role")).thenReturn(role);
        when(user.getString("status")).thenReturn(status);
        Firestore db = mock(Firestore.class, RETURNS_DEEP_STUBS);
        when(db.collection("users").document(anyString()).get()).thenReturn(ApiFutures.immediateFuture(user));

        try (var a = mockStatic(FirebaseAuth.class); var f = mockStatic(FirestoreClient.class)) {
            a.when(FirebaseAuth::getInstance).thenReturn(auth);
            f.when(FirestoreClient::getFirestore).thenReturn(db);
            new FirebaseTokenFilter().doFilter(request, response, chain);
        }
        assertEquals(expected, response.getStatus());
        assertEquals(expected == 200, chain.getRequest() != null);
    }
}
