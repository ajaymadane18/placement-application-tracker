
package placement_tracker.backend.Config;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import placement_tracker.backend.Model.Interview;
import placement_tracker.backend.Repo.InterviewRepo;
import placement_tracker.backend.Services.EmailService;

@Component
public class InterviewScheduler {

    @Autowired
    private InterviewRepo interviewRepo;

    @Autowired
    private EmailService emailService;

    private static final ZoneId ZONE =
            ZoneId.of("Asia/Kolkata");

    // Check interviews every minute
    @Scheduled(fixedRate = 60000)
    @Transactional
    public void sendInterviewReminders() {

        LocalDate today = LocalDate.now(ZONE);

        List<Interview> interviews =
                interviewRepo
                .findByInterviewStatusAndInterviewDateGreaterThanEqual(
                        "Scheduled", today
                );

        LocalDateTime currentTime = LocalDateTime.now(ZONE);

        for (Interview interview : interviews) {

            try {

                LocalDateTime interviewDateTime =
                        LocalDateTime.of(
                                interview.getInterviewDate(),
                                interview.getInterviewTime()
                        );

                // Ignore interviews that have already started
                if (!currentTime.isBefore(interviewDateTime)) {
                    continue;
                }

                LocalDateTime reminder24Time =
                        interviewDateTime.minusHours(24);

                LocalDateTime reminder12Time =
                        interviewDateTime.minusHours(12);

                String userEmail = interview.getApplication()
                        .getRegister().getEmail();

                String companyName = interview.getApplication()
                        .getCompanyName();

                String jobRole = interview.getApplication()
                        .getJobRole();

                // 24-hour reminder
                if (!interview.isReminder24HoursSent()
                        && !currentTime.isBefore(reminder24Time)
                        && currentTime.isBefore(reminder12Time)) {

                    emailService.send24HourReminder(
                            userEmail,
                            interview,
                            companyName,
                            jobRole
                    );

                    interview.setReminder24HoursSent(true);

                    interviewRepo.save(interview);

                    System.out.println(
                            "24-hour reminder sent to: " + userEmail
                    );
                }

                // 12-hour reminder
                if (!interview.isReminder12HoursSent()
                        && !currentTime.isBefore(reminder12Time)
                        && currentTime.isBefore(interviewDateTime)) {

                    emailService.send12HourReminder(
                            userEmail,
                            interview,
                            companyName,
                            jobRole
                    );

                    interview.setReminder12HoursSent(true);

                    interviewRepo.save(interview);

                    System.out.println(
                            "12-hour reminder sent to: " + userEmail
                    );
                }

            } catch (Exception e) {

                System.err.println(
                        "Failed to send reminder for interview ID "
                        + interview.getInterview_id()
                        + ": " + e.getMessage()
                );
            }
        }
    }
}
