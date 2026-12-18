package placement_tracker.backend.Controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import placement_tracker.backend.Model.Interview;
import placement_tracker.backend.Services.InterviewService;

@RestController
@RequestMapping("/api/interviews")
@CrossOrigin
public class InterviewController {

    @Autowired
    private InterviewService interviewService;


    // Add Interview
    @PostMapping("/add/{applicationId}")
    public ResponseEntity<Interview> addInterview(
            @PathVariable long applicationId,
            @RequestBody Interview interview,
            Authentication authentication) {
        System.out.println(interview);
        String email = authentication.getName();
         
        Interview savedInterview = interviewService.addInterview(
                applicationId, interview, email);

        return ResponseEntity.ok(savedInterview);
    }


    // Get Interviews
    @GetMapping("/get/{applicationId}")
    public ResponseEntity<List<Interview>> getInterviews(
            @PathVariable long applicationId,
            Authentication authentication) {

        String email = authentication.getName();

        List<Interview> interviews = interviewService.getInterviews(
                applicationId, email);

        return ResponseEntity.ok(interviews);
    }


    // Update Interview
    @PutMapping("/update/{interviewId}")
    public ResponseEntity<Interview> updateInterview(
            @PathVariable long interviewId,
            @RequestBody Interview interview,
            Authentication authentication) {

        String email = authentication.getName();

        Interview updatedInterview = interviewService.updateInterview(
                interviewId, interview, email);

        return ResponseEntity.ok(updatedInterview);
    }


    // Delete Interview
    @DeleteMapping("/delete/{interviewId}")
    public ResponseEntity<String> deleteInterview(
            @PathVariable long interviewId,
            Authentication authentication) {

        String email = authentication.getName();

        String response = interviewService.deleteInterview(interviewId, email);

        return ResponseEntity.ok(response);
    }

}