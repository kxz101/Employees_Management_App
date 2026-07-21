package repo;

import model.Payroll;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface PayrollRepo extends JpaRepository<Payroll, Long> {


    Optional<Payroll> findByEmployeeEmployeeIdAndPayrollMonth(Long employeeId, LocalDate payrollMonth);
    List<Payroll> findByEmployee_EmployeeId(Long employeeId);
    List<Payroll> findByPayrollMonth(LocalDate payrollMonth);


}
