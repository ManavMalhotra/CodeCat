package app;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import app.controller.ClassController;
import app.model.ClassEntity;
import app.service.ClassService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class ClassAccessTests {

    private final ClassService service = mock(ClassService.class);
    private MockMvc mvc;

    @BeforeEach
    void setUp() throws Exception {
        ClassController controller = new ClassController();
        ReflectionTestUtils.setField(controller, "classService", service);
        mvc = MockMvcBuilders.standaloneSetup(controller).build();

        ClassEntity existing = new ClassEntity();
        existing.setTeacherId("owner");
        existing.setCourseId("c1");
        when(service.getClassById("k1")).thenReturn(existing);
        when(service.teachesCourse("coteacher", "c1")).thenReturn(true);
        when(service.createClass(any())).thenReturn(existing);
        when(service.updateClass(any(), any())).thenReturn(existing);
        when(service.cancelClass(any(), any())).thenReturn(existing);
        when(service.rescheduleClass(any(), any())).thenReturn(existing);
    }

    private void expect(String method, String path, String uid, String role, int expected) throws Exception {
        mvc.perform(request(HttpMethod.valueOf(method), path)
                        .requestAttr("uid", uid).requestAttr("role", role)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseId\":\"c1\",\"teacherId\":\"" + uid + "\"}"))
                .andExpect(status().is(expected));
    }

    @ParameterizedTest
    @CsvSource({
        "PUT,    /api/classes/k1",
        "DELETE, /api/classes/k1",
        "POST,   /api/classes/k1/cancel",
        "PUT,    /api/classes/k1/reschedule",
    })
    void onlyAdminsAndTheClassTeachersChangeAClass(String method, String path) throws Exception {
        expect(method, path, "s1", "student", 403);
        expect(method, path, "owner", "student", 403);
        expect(method, path, "other", "teacher", 403);
        expect(method, path, "owner", "teacher", 200);
        expect(method, path, "coteacher", "teacher", 200);
        expect(method, path, "a1", "admin", 200);
    }

    @Test
    void teachersOnlyScheduleForTheirOwnCourses() throws Exception {
        expect("POST", "/api/classes", "s1", "student", 403);
        expect("POST", "/api/classes", "other", "teacher", 403);
        verify(service, never()).createClass(any());
        expect("POST", "/api/classes", "coteacher", "teacher", 200);
        expect("POST", "/api/classes", "a1", "admin", 200);
    }
}
