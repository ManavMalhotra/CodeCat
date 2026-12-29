package app.filter;

import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseToken;
import com.google.firebase.cloud.FirestoreClient;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

public class FirebaseTokenFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        if (isPublic(request)) {
            filterChain.doFilter(request, response);
            return;
        }

        String header = request.getHeader("Authorization");

        if (header == null || !header.startsWith("Bearer ")) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("Missing or invalid Authorization header");
            return;
        }

        String token = header.substring(7);

        try {
            FirebaseToken decodedToken = FirebaseAuth.getInstance().verifyIdToken(token);

            String uid = decodedToken.getUid();
            String email = decodedToken.getEmail();

            request.setAttribute("uid", uid);
            request.setAttribute("email", email);

            loadUserRole(request, uid);

        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("Invalid Firebase token");
            return;
        }

        if (requiresAdmin(request) && !"admin".equalsIgnoreCase((String) request.getAttribute("role"))) {
            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            response.getWriter().write("Admin access required");
            return;
        }

        filterChain.doFilter(request, response);
    }

    /** Only applying as a teacher is public; reviewing applications is not. */
    private static boolean isPublic(HttpServletRequest request) {
        String path = request.getServletPath();
        String method = request.getMethod();
        return "/api/health".equals(path)
                || ("POST".equals(method) && "/api/teacher-requests".equals(path))
                || ("GET".equals(method) && path.startsWith("/api/users/public/"));
    }

    private static boolean requiresAdmin(HttpServletRequest request) {
        String path = request.getServletPath();
        return path.startsWith("/admin/")
                || path.startsWith("/api/admin/")
                || path.startsWith("/api/teacher-requests")
                || ("/api/users".equals(path) && !"POST".equals(request.getMethod()));
    }

    /** Blocked accounts, and accounts whose lookup fails, get no role and so fail every role check. */
    private void loadUserRole(HttpServletRequest request, String uid) {
        try {
            Firestore db = FirestoreClient.getFirestore();
            DocumentSnapshot doc = db.collection("users").document(uid).get().get();

            if (doc.exists() && !"blocked".equalsIgnoreCase(doc.getString("status"))) {
                request.setAttribute("role", doc.getString("role"));
            }
        } catch (Exception e) {
            System.err.println("Warning: Could not load user role/status: " + e.getMessage());
        }
    }
}
