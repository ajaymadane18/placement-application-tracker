
package placement_tracker.backend.Repo;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import placement_tracker.backend.Model.Application;
import placement_tracker.backend.Model.Interview;

public interface InterviewRepo extends JpaRepository<Interview, Long> {

    // Get interviews for a particular application
    List<Interview> findByApplication(Application application);

    // Get all upcoming scheduled interviews
    List<Interview> findByInterviewStatusAndInterviewDateGreaterThanEqual(
            String interviewStatus,
            LocalDate interviewDate
    );
}
