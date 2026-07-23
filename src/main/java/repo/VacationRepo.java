package repo;

import aj.org.objectweb.asm.commons.Remapper;
import model.StatusEnum;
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
    Long countByEmployee_Department_DepartmentIdAndStatus(
            Long departmentId,
            StatusEnum status);

    Long countByEmployee_EmployeeIdAndStatus
            (Long employeeId, StatusEnum statusEnum);

    List<Vacation> findFirstByEmployee_EmployeeIdAndStatusAndEndDateGreaterThanEqualOrderByStartDateAsc
            (Long employeeId, StatusEnum statusEnum, LocalDate today);
}
