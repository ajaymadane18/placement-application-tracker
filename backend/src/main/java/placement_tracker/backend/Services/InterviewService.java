package placement_tracker.backend.Services;


import java.util.List;

import placement_tracker.backend.Model.Interview;

public interface InterviewService {

    Interview addInterview(long applicationId, Interview interview, String email);

    List<Interview> getInterviews(long applicationId, String email);

    Interview updateInterview(long interviewId, Interview interview, String email);

    String deleteInterview(long interviewId, String email);
}