package placement_tracker.backend.Repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import placement_tracker.backend.Model.Application;
import placement_tracker.backend.Model.Interview;

public interface InterviewRepo extends JpaRepository<Interview, Long>{
   
	 List<Interview> findByApplication(Application application);
}
