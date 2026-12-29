package app;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import app.controller.ProgressController;
import app.model.Progress;
import app.service.ProgressService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class ProgressAccessTests {

    private final ProgressService service = mock(ProgressService.class);
    private MockMvc mvc;

    @BeforeEach
    void setUp() throws Exception {
        ProgressController controller = new ProgressController();
        ReflectionTestUtils.setField(controller, "progressService", service);
        mvc = MockMvcBuilders.standaloneSetup(controller).build();
        when(service.getProgress("p1")).thenReturn(new Progress("p1", "s1", "c1", "l1"));
        when(service.createProgress(any())).thenReturn("new");
    }

    private void expect(String method, String path, String uid, String role, int expected) throws Exception {
        mvc.perform(request(HttpMethod.valueOf(method), path)
                        .requestAttr("uid", uid).requestAttr("role", role)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"id\":\"p1\",\"studentId\":\"s1\"}"))
                .andExpect(status().is(expected));
    }

    @ParameterizedTest
    @ValueSource(strings = {"/api/progress/p1", "/api/progress/lesson/s1/l1", "/api/progress/course/s1/c1"})
    void studentsReadOnlyTheirOwnProgress(String path) throws Exception {
        expect("GET", path, "s2", "student", 403);
        expect("GET", path, "s1", "student", 200);
        expect("GET", path, "t1", "teacher", 200);
        expect("GET", path, "a1", "admin", 200);
    }

    @Test
    void onlyTheStudentCanChangeTheirProgress() throws Exception {
        expect("POST", "/api/progress/s1/c1/l1/mark-complete", "s2", "student", 403);
        expect("PUT", "/api/progress/p1", "s2", "student", 403);
        verify(service, never()).markLessonComplete(any(), any(), any());
        verify(service, never()).updateProgress(any(), any());
        expect("POST", "/api/progress/s1/c1/l1/mark-complete", "s1", "student", 200);
        expect("PUT", "/api/progress/p1", "s1", "student", 200);
        verify(service).updateProgress(eq("p1"), any());
    }

    @Test
    void newProgressIsAlwaysSavedAsTheCallersOwn() throws Exception {
        expect("POST", "/api/progress", "s2", "student", 200);
        ArgumentCaptor<Progress> saved = ArgumentCaptor.forClass(Progress.class);
        verify(service).createProgress(saved.capture());
        assertEquals("s2", saved.getValue().getStudentId());
        assertNull(saved.getValue().getId());
    }
}
