package app.filter;

import com.google.cloud.firestore.DocumentSnapshot;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.FirebaseToken;
import com.google.firebase.cloud.FirestoreClient;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Every admin-service request needs a valid Firebase token and, unless listed in
 * {@link #isOpenToAnySignedInUser}, the admin role. Roles are read fresh on each request so that
 * blocking or demoting an admin takes effect immediately, and a failed lookup denies access.
 */
public class AdminAuthFilter extends OncePerRequestFilter {

    private static final Logger logger = LoggerFactory.getLogger(AdminAuthFilter.class);

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            deny(response, HttpServletResponse.SC_UNAUTHORIZED, "Missing or invalid Authorization header");
            return;
        }

        String uid;
        try {
            FirebaseToken token = FirebaseAuth.getInstance().verifyIdToken(header.substring(7));
            uid = token.getUid();
        } catch (FirebaseAuthException | IllegalArgumentException e) {
            deny(response, HttpServletResponse.SC_UNAUTHORIZED, "Invalid Firebase token");
            return;
        }

        String role;
        String status;
        try {
            DocumentSnapshot user = FirestoreClient.getFirestore().collection("users").document(uid).get().get();
            role = user.exists() ? user.getString("role") : null;
            status = user.exists() ? user.getString("status") : null;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            deny(response, HttpServletResponse.SC_SERVICE_UNAVAILABLE, "Could not verify access. Please try again.");
            return;
        } catch (Exception e) {
            logger.error("Role lookup failed for {}: {}", uid, e.getMessage());
            deny(response, HttpServletResponse.SC_SERVICE_UNAVAILABLE, "Could not verify access. Please try again.");
            return;
        }

        if ("blocked".equalsIgnoreCase(status)) {
            deny(response, HttpServletResponse.SC_FORBIDDEN, "Account is blocked");
            return;
        }
        if (!"admin".equalsIgnoreCase(role) && !isOpenToAnySignedInUser(request)) {
            deny(response, HttpServletResponse.SC_FORBIDDEN, "Admin access required");
            return;
        }

        request.setAttribute("uid", uid);
        request.setAttribute("role", role);
        filterChain.doFilter(request, response);
    }

    /** Dashboards for every role read the platform settings, and anyone signed in may ask for help. */
    private static boolean isOpenToAnySignedInUser(HttpServletRequest request) {
        String path = request.getServletPath();
        return ("GET".equals(request.getMethod()) && "/admin/settings".equals(path))
                || ("POST".equals(request.getMethod()) && "/admin/support/tickets".equals(path));
    }

    private static void deny(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("text/plain;charset=UTF-8");
        response.getWriter().write(message);
    }
}
