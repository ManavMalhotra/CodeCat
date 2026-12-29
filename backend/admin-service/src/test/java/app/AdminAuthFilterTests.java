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

import app.filter.AdminAuthFilter;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

class AdminAuthFilterTests {

    /** Returns 200 when the request reaches the controller, otherwise the filter's status. */
    private int call(String method, String path, String role, String status, boolean lookupFails) throws Exception {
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
        when(db.collection("users").document(anyString()).get()).thenReturn(lookupFails
                ? ApiFutures.immediateFailedFuture(new IllegalStateException("down"))
                : ApiFutures.immediateFuture(user));

        try (var a = mockStatic(FirebaseAuth.class); var f = mockStatic(FirestoreClient.class)) {
            a.when(FirebaseAuth::getInstance).thenReturn(auth);
            f.when(FirestoreClient::getFirestore).thenReturn(db);
            new AdminAuthFilter().doFilter(request, response, chain);
        }
        assertEquals(response.getStatus() == 200, chain.getRequest() != null);
        return response.getStatus();
    }

    @ParameterizedTest
    @CsvSource({
        "GET,  /admin/users,            ,        active,  401",
        "GET,  /admin/users,            student, active,  403",
        "PUT,  /admin/user/x/block,     teacher, active,  403",
        "PUT,  /admin/settings,         teacher, active,  403",
        "GET,  /admin/support/tickets,  student, active,  403",
        "GET,  /admin/users,            admin,   blocked, 403",
        "GET,  /admin/users,            admin,   active,  200",
        "GET,  /admin/settings,         student, active,  200",
        "POST, /admin/support/tickets,  student, active,  200",
        "POST, /admin/support/tickets,  ,        active,  401",
    })
    void enforcesRoles(String method, String path, String role, String status, int expected) throws Exception {
        assertEquals(expected, call(method, path, role, status, false));
    }

    @Test
    void deniesWhenTheRoleCannotBeChecked() throws Exception {
        assertEquals(503, call("GET", "/admin/users", "admin", "active", true));
    }
}
