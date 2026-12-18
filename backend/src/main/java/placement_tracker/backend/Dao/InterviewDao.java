package placement_tracker.backend.Dao;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import placement_tracker.backend.Model.Application;
import placement_tracker.backend.Model.Interview;
import placement_tracker.backend.Repo.InterviewRepo;
import placement_tracker.backend.Repo.UserRepo;
import placement_tracker.backend.Services.InterviewService;

@Service
public class InterviewDao implements InterviewService {

    @Autowired
    private InterviewRepo interviewRepo;

    @Autowired
    private UserRepo userRepo;


    @Override
    public Interview addInterview(long applicationId, Interview interview, String email) {

        Application application = userRepo
                .findUserApplication(applicationId, email)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        interview.setApplication(application);

        if (interview.getInterviewStatus() == null ||
                interview.getInterviewStatus().isBlank()) {

            interview.setInterviewStatus("Scheduled");
        }

        return interviewRepo.save(interview);
    }


    @Override
    public List<Interview> getInterviews(long applicationId, String email) {

        Application application = userRepo
                .findUserApplication(applicationId, email)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        return interviewRepo.findByApplication(application);
    }


    @Override
    public Interview updateInterview(long interviewId, Interview updatedInterview, String email) {

        Interview existingInterview = interviewRepo.findById(interviewId)
                .orElseThrow(() -> new RuntimeException("Interview not found"));

        userRepo.findUserApplication(
                existingInterview.getApplication().getApplication_id(), email)
                .orElseThrow(() -> new RuntimeException("Unauthorized access"));

        existingInterview.setInterviewRound(updatedInterview.getInterviewRound());
        existingInterview.setInterviewDate(updatedInterview.getInterviewDate());
        existingInterview.setInterviewTime(updatedInterview.getInterviewTime());
        existingInterview.setInterviewMode(updatedInterview.getInterviewMode());
        existingInterview.setMeetingLink(updatedInterview.getMeetingLink());
        existingInterview.setInterviewStatus(updatedInterview.getInterviewStatus());
        existingInterview.setNotes(updatedInterview.getNotes());

        return interviewRepo.save(existingInterview);
    }


    @Override
    public String deleteInterview(long interviewId, String email) {

        Interview existingInterview = interviewRepo.findById(interviewId)
                .orElseThrow(() -> new RuntimeException("Interview not found"));

        userRepo.findUserApplication(
                existingInterview.getApplication().getApplication_id(), email)
                .orElseThrow(() -> new RuntimeException("Unauthorized access"));

        interviewRepo.delete(existingInterview);

        return "Interview deleted successfully";
    }

}