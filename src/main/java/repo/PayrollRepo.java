package repo;

import aj.org.objectweb.asm.commons.Remapper;
import model.Payroll;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface PayrollRepo extends JpaRepository<Payroll, Long> {


    Optional<Payroll> findByEmployee_EmployeeIdAndPayrollMonth(Long employeeId, LocalDate payrollMonth);
    List<Payroll> findByEmployee_EmployeeId(Long employeeId);
    List<Payroll> findByPayrollMonth(LocalDate payrollMonth);
    List<Payroll> findByEmployee_Department_DepartmentId(Long departmentId);
    List<Payroll> findByEmployee_Department_DepartmentIdAndPayrollMonth
            (Long departmentId, LocalDate payrollMonth);


    List<Payroll> findFirstByEmployee_EmployeeIdOrderByPayrollMonthDesc(Long employeeId);
}
