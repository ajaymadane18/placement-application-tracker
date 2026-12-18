package placement_tracker.backend.Repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import placement_tracker.backend.Model.Application;
import placement_tracker.backend.Model.Register;

public interface UserRepo extends JpaRepository<Application, Long> {

    List<Application> findByRegister(Register register);

    @Query("SELECT a FROM Application a WHERE a.application_id = :applicationId AND a.register.email = :email")
    Optional<Application> findUserApplication(
            @Param("applicationId") long applicationId,
            @Param("email") String email);

}