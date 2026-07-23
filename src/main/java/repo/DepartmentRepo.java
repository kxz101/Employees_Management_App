package repo;

import model.Department;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DepartmentRepo extends JpaRepository<Department, Long> {

    Optional<Department> findByDepartmentName(String departmentName);

    Optional<Department> findByPhoneNumber(String phoneNumber);

    Optional<Department> findByEmail(String email);

    boolean existsByManager_EmployeeId(Long employeeId);

}
