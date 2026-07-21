package repo;

import model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepo extends JpaRepository<User, Long> {


    Optional<User> findByEmployee_EmployeeId(Long EmployeeId);
    Optional<User> findByUsername(String username);

    List<User> findByRole_RoleId(Long roleId);
    List<User> findByEnabled(Boolean enabled);
    boolean existsByUsername(String username);
    boolean existsByEmployeeEmployeeId(Long employeeId);

}
