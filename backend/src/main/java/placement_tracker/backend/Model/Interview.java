
package placement_tracker.backend.Model;

import java.time.LocalDate;
import java.time.LocalTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "interviews")
public class Interview {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long interview_id;

    private String interviewRound;

    private LocalDate interviewDate;

    private LocalTime interviewTime;

    private String interviewMode;

    private String meetingLink;

    private String interviewStatus;

    private String notes;

    // Track email reminders
    private boolean reminder24HoursSent = false;

    private boolean reminder12HoursSent = false;

    @ManyToOne
    @JoinColumn(name = "application_id", nullable = false)
    private Application application;

    public long getInterview_id() {
        return interview_id;
    }

    public void setInterview_id(long interview_id) {
        this.interview_id = interview_id;
    }

    public String getInterviewRound() {
        return interviewRound;
    }

    public void setInterviewRound(String interviewRound) {
        this.interviewRound = interviewRound;
    }

    public LocalDate getInterviewDate() {
        return interviewDate;
    }

    public void setInterviewDate(LocalDate interviewDate) {
        this.interviewDate = interviewDate;
    }

    public LocalTime getInterviewTime() {
        return interviewTime;
    }

    public void setInterviewTime(LocalTime interviewTime) {
        this.interviewTime = interviewTime;
    }

    public String getInterviewMode() {
        return interviewMode;
    }

    public void setInterviewMode(String interviewMode) {
        this.interviewMode = interviewMode;
    }

    public String getMeetingLink() {
        return meetingLink;
    }

    public void setMeetingLink(String meetingLink) {
        this.meetingLink = meetingLink;
    }

    public String getInterviewStatus() {
        return interviewStatus;
    }

    public void setInterviewStatus(String interviewStatus) {
        this.interviewStatus = interviewStatus;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public boolean isReminder24HoursSent() {
        return reminder24HoursSent;
    }

    public void setReminder24HoursSent(boolean reminder24HoursSent) {
        this.reminder24HoursSent = reminder24HoursSent;
    }

    public boolean isReminder12HoursSent() {
        return reminder12HoursSent;
    }

    public void setReminder12HoursSent(boolean reminder12HoursSent) {
        this.reminder12HoursSent = reminder12HoursSent;
    }

    public Application getApplication() {
        return application;
    }

    public void setApplication(Application application) {
        this.application = application;
    }

    @Override
    public String toString() {
        return "Interview [interview_id=" + interview_id
                + ", interviewRound=" + interviewRound
                + ", interviewDate=" + interviewDate
                + ", interviewTime=" + interviewTime
                + ", interviewMode=" + interviewMode
                + ", meetingLink=" + meetingLink
                + ", interviewStatus=" + interviewStatus
                + ", notes=" + notes
                + ", reminder24HoursSent=" + reminder24HoursSent
                + ", reminder12HoursSent=" + reminder12HoursSent
                + "]";
    }
}
