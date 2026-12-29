package app;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.mockStatic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import app.controller.EnrollmentController;
import app.filter.FirebaseTokenFilter;
import app.service.EnrollmentService;
import com.google.firebase.cloud.FirestoreClient;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class EnrollmentAccessTests {

    private EnrollmentController controller;
    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        controller = new EnrollmentController();
        ReflectionTestUtils.setField(controller, "enrollmentService", mock(EnrollmentService.class));
        mvc = MockMvcBuilders.standaloneSetup(controller).build();
    }

    private void expect(String method, String path, String role, int expected) throws Exception {
        mvc.perform(request(HttpMethod.valueOf(method), path)
                        .requestAttr("uid", "u1").requestAttr("role", role)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"courseId\":\"c1\"}"))
                .andExpect(status().is(expected));
    }

    @ParameterizedTest
    @CsvSource({
        "POST, /api/enrollment-requests/r1/approve",
        "POST, /api/enrollment-requests/r1/reject",
        "GET,  /api/enrollment-requests",
        "GET,  /api/enrollment-requests/enriched/all",
        "GET,  /api/enrollments",
        "GET,  /api/enrollments/stats",
    })
    void onlyAdminsReviewEnrolments(String method, String path) throws Exception {
        try (var firestore = mockStatic(FirestoreClient.class)) {
            expect(method, path, "student", 403);
            expect(method, path, "teacher", 403);
            firestore.verifyNoInteractions();
        }
    }

    @Test
    void adminsAndTeachersReachTheirLists() throws Exception {
        expect("GET", "/api/enrollments", "admin", 200);
        expect("GET", "/api/enrollments/course/c1", "teacher", 200);
        expect("GET", "/api/enrollments/course/c1", "student", 403);
    }

    @Test
    void studentsCannotEnrolThemselves() throws Exception {
        expect("POST", "/api/enrollments", "student", 405);
    }

    @Test
    void theInternalCallHeaderNoLongerSkipsSignIn() throws Exception {
        MockMvc filtered = MockMvcBuilders.standaloneSetup(controller).addFilters(new FirebaseTokenFilter()).build();
        filtered.perform(request(HttpMethod.GET, "/api/enrollments").header("X-Internal-Call", "true"))
                .andExpect(status().isUnauthorized());
    }
}
