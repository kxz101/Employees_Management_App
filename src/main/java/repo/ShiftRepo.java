package repo;

import model.Shift;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface ShiftRepo extends JpaRepository<Shift, Long> {


    List<Shift> findByEmployee_EmployeeId(Long employeeId);
    List<Shift> findByShiftDate(LocalDate shiftDate);
    List<Shift> findByStatusId(Long statusId);

    List<Shift> findByShiftDateGreaterThanEqualAndShiftDateLessThan(LocalDate start, LocalDate end);
    List<Shift> findByEmployee_Department_DepartmentId(Long departmentId);

}
