package repo;

import model.Department;
import model.Employee;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface EmployeeRepo extends JpaRepository<Employee, Long> {

    Optional<Employee> findByPhone_Number(String phoneNumber);
    Optional<Employee> findByUser_UserId(Long userId);
    Optional<Employee> findByTaxId(String taxId);

    List<Employee> findByDepartment_DepartmentId(Long departmentId);
    List<Employee> findByDepartment(Department department);
    List<Employee> findByRole_RoleId(Long RoleId);

    List<Employee> findByFirstNameAndLastName(String firstName, String lastName);
    List<Employee> findByBirthday(LocalDate birthday);
    List<Employee>
    findByDepartment_DepartmentIdAndFirstNameContainingIgnoreCaseAndLastNameContainingIgnoreCase(
            Long departmentId,
            String firstName,
            String lastName
    );

    Long countByDepartment_DepartmentId(Long departmentId);

}
