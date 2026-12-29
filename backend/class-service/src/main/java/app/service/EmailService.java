package app.service;

import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendClassNotification(String toEmail, String recipientName,
                                      String classTitle, String formattedTime,
                                      String meetingLink, String eventType,
                                      String reason) {
        if (toEmail == null || toEmail.isBlank()) return;
        try {
            String safeTitle = (classTitle == null || classTitle.isBlank()) ? "Live class" : classTitle;
            String heading;
            String subjectPrefix;
            String lead;

            if ("rescheduled".equalsIgnoreCase(eventType)) {
                subjectPrefix = "Class rescheduled: ";
                heading = "Class rescheduled";
                lead = "A live class has moved to a new time.";
            } else if ("cancelled".equalsIgnoreCase(eventType)) {
                subjectPrefix = "Class cancelled: ";
                heading = "Class cancelled";
                lead = "A scheduled live class has been cancelled.";
            } else {
                subjectPrefix = "New live class scheduled: ";
                heading = "New class scheduled";
                lead = "A new live class has been added to your schedule.";
            }

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(toEmail);
            helper.setSubject(subjectPrefix + safeTitle);
            helper.setText(buildEmailHtml(heading, lead, recipientName, safeTitle, formattedTime, meetingLink, reason, eventType), true);
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Email failed for " + toEmail + ": " + e.getMessage());
        }
    }

    private String escapeHtml(String raw) {
        if (raw == null) return "";
        return raw.replace("&", "&amp;")
                  .replace("<", "&lt;")
                  .replace(">", "&gt;")
                  .replace("\"", "&quot;")
                  .replace("'", "&#39;");
    }

    private String safeHttpUrl(String url) {
        if (url == null) return null;
        String trimmed = url.trim();
        if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
            return trimmed;
        }
        return null;
    }

    private String buildEmailHtml(String heading, String lead, String name, String title,
                                  String formattedTime, String meetingLink, String reason,
                                  String eventType) {
        String safeName = escapeHtml((name == null || name.isBlank()) ? "there" : name);
        String safeTitle = escapeHtml(title);
        String safeTime = escapeHtml((formattedTime == null || formattedTime.isBlank()) ? "Time TBD" : formattedTime);
        String reasonBlock = (reason != null && !reason.isBlank())
                ? "<p style=\"margin:8px 0 0;color:#524B45\"><strong>Reason:</strong> " + escapeHtml(reason) + "</p>"
                : "";
        String cleanLink = safeHttpUrl(meetingLink);
        String buttonBlock = (cleanLink != null && !"cancelled".equalsIgnoreCase(eventType))
                ? "<a href=\"" + escapeHtml(cleanLink) + "\" style=\"display:inline-block;margin-top:20px;padding:12px 22px;background:#C2410C;color:#FFFFFF;border-radius:10px;text-decoration:none;font-weight:600;font-size:14px\">Join class</a>"
                : "";

        return """
            <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#FAF7F2;border-radius:16px;border:1px solid #E6DFD5;color:#1F1B18">
              <div style="font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#9A3412">CodeCat</div>
              <h2 style="margin:8px 0 12px;font-size:22px;line-height:1.25;color:#1F1B18">%s</h2>
              <p style="margin:0 0 8px;color:#3B3530">Hi %s,</p>
              <p style="margin:0 0 16px;color:#524B45">%s</p>
              <div style="background:#FFFFFF;padding:16px 18px;border-radius:12px;border:1px solid #E6DFD5">
                <p style="margin:0;color:#1F1B18"><strong>Class:</strong> %s</p>
                <p style="margin:8px 0 0;color:#1F1B18"><strong>Time:</strong> %s</p>
                %s
              </div>
              %s
            </div>
        """.formatted(heading, safeName, lead, safeTitle, safeTime, reasonBlock, buttonBlock);
    }
}
