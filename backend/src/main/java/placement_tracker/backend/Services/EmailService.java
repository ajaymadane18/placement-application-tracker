
package placement_tracker.backend.Services;

import java.time.format.DateTimeFormatter;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import placement_tracker.backend.Model.Interview;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    // Common method to send interview reminder
    private void sendReminder(
            String userEmail,
            Interview interview,
            String companyName,
            String jobRole,
            String subject,
            String reminderMessage) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(senderEmail);
        message.setTo(userEmail);
        message.setSubject(subject);

        String interviewDate = interview.getInterviewDate()
                .format(DateTimeFormatter.ofPattern("dd-MM-yyyy"));

        String interviewTime = interview.getInterviewTime()
                .format(DateTimeFormatter.ofPattern("hh:mm a"));

        String emailBody =
                "Hello,\n\n"
                + reminderMessage + "\n\n"
                + "Interview Details:\n\n"
                + "Company: " + companyName + "\n"
                + "Job Role: " + jobRole + "\n"
                + "Interview Round: " + interview.getInterviewRound() + "\n"
                + "Interview Date: " + interviewDate + "\n"
                + "Interview Time: " + interviewTime + "\n"
                + "Interview Mode: " + interview.getInterviewMode() + "\n"
                + "Meeting Link: " + interview.getMeetingLink() + "\n\n"
                + "Please be prepared and join on time.\n\n"
                + "Best Regards,\n"
                + "Placement Application Tracker";

        message.setText(emailBody);

        mailSender.send(message);
    }

    // Send reminder 24 hours before interview
    public void send24HourReminder(
            String userEmail,
            Interview interview,
            String companyName,
            String jobRole) {

        sendReminder(
                userEmail,
                interview,
                companyName,
                jobRole,
                "Interview Reminder - 24 Hours Remaining",
                "Your interview is scheduled for tomorrow. This is your 24-hour reminder."
        );
    }

    // Send reminder 12 hours before interview
    public void send12HourReminder(
            String userEmail,
            Interview interview,
            String companyName,
            String jobRole) {

        sendReminder(
                userEmail,
                interview,
                companyName,
                jobRole,
                "Interview Reminder - 12 Hours Remaining",
                "Your interview starts in approximately 12 hours. Please prepare accordingly."
        );
    }
}
