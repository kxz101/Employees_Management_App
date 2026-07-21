package repo;

import model.Vacation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface VacationRepo extends JpaRepository<Vacation, Long> {

    List<Vacation> findByEmployee_EmployeeId(Long employeeId);
    List<Vacation> findByEmployee_DepartmentId(Long departmentId);

    List<Vacation> findByRequestDate(LocalDate requestDate);
    List<Vacation> findByReviewedBy(String approvedBy);
    List<Vacation> findByStatus_statusId(Long statusId);

}
