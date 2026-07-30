package com.em.em_backend.service;

import com.em.em_backend.dto.PayrollOwnShowDTO;
import com.em.em_backend.exception.ResourceNotFoundException;
import com.em.em_backend.model.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.em.em_backend.repo.EmployeeRepo;
import com.em.em_backend.repo.PayrollRepo;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;

@Service
public class PayrollService {


    private final EmployeeRepo employeeRepo;
    private final PayrollRepo payrollRepo;
    private final EmployeeService employeeService;

    public PayrollService(EmployeeRepo employeeRepo, PayrollRepo payrollRepo, EmployeeService employeeService) {
        this.employeeRepo = employeeRepo;
        this.payrollRepo = payrollRepo;
        this.employeeService = employeeService;
    }
    // worked hours * hourly rate * tax % = new Wage

    //period for LocalDate - LocalDate
    //Duration for LocalDateTime - LocalDateTime

    public BigDecimal getTaxRate(TaxClass taxClass) {

        return switch (taxClass) {
            case CLASS_I, CLASS_IV -> new BigDecimal("0.20");
            case CLASS_II -> new BigDecimal("0.18");
            case CLASS_III -> new BigDecimal("0.12");
            case CLASS_V -> new BigDecimal("0.30");
            case CLASS_VI -> new BigDecimal("0.40");
        };
    }
    public BigDecimal calcGrossWage(Payroll payroll){

        BigDecimal workedHours = payroll.getWorkedHours();
        BigDecimal hourlyRate = payroll.getHourlyRate();

        return (workedHours.multiply(hourlyRate));

    }

    public BigDecimal calcNetWage(Payroll payroll){

        BigDecimal taxRate = getTaxRate(payroll.getTaxClass());
        BigDecimal grossWage = calcGrossWage(payroll);
        BigDecimal netRate = BigDecimal.ONE.subtract(taxRate);

        return (grossWage.multiply(netRate));

    }


    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public PayrollOwnShowDTO showOnePayroll(User user, LocalDate month){
        Employee employee = employeeService.checkEmployeeForUser(user);

        LocalDate normalizedMonth = month.withDayOfMonth(1);
        Payroll payroll = payrollRepo.findByEmployee_EmployeeIdAndPayrollMonth(
                employee.getEmployeeId(), normalizedMonth).orElseThrow(
                ()-> new ResourceNotFoundException("No Payroll for employe id :",employee.getEmployeeId())
        );

        return payrollToPayrollShowDTO(payroll);

    }

    //helper method
    public PayrollOwnShowDTO payrollToPayrollShowDTO(Payroll payroll){

        PayrollOwnShowDTO payrollOwnShowDTO = new PayrollOwnShowDTO();
        Employee employee = payroll.getEmployee();
        payrollOwnShowDTO.setEmployeeId(payroll.getEmployee().getEmployeeId());
        payrollOwnShowDTO.setDepartmentName(employee.getDepartment().getDepartmentName());
        payrollOwnShowDTO.setFirstName(employee.getFirstName());
        payrollOwnShowDTO.setLastName(employee.getLastName());
        payrollOwnShowDTO.setHourlyRate(payroll.getHourlyRate());
        payrollOwnShowDTO.setPayrollMonth(payroll.getPayrollMonth());
        payrollOwnShowDTO.setWorkedHours(payroll.getWorkedHours());
        payrollOwnShowDTO.setGrossWage(payroll.getGrossWage());
        payrollOwnShowDTO.setTaxRate(getTaxRate(payroll.getTaxClass()));
        payrollOwnShowDTO.setNetWage(payroll.getNetWage());


        return payrollOwnShowDTO;
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public PayrollOwnShowDTO employeePayroll(User user, Long employeeId, LocalDate month){
        Employee employee = employeeService.checkEmployeeForUser(user);

        Employee desiredEmployee = employeeRepo.findById(employeeId).orElseThrow(
                ()-> new ResourceNotFoundException("no employee with id",employeeId)
        );

        if(user.getRole() == RoleEnum.MANAGER && !Objects.equals(
                desiredEmployee.getDepartment().getDepartmentId(), employee.getDepartment().getDepartmentId())){
            throw new AccessDeniedException("You cannot access employees from different departments");
        }

        LocalDate normalizedMonth = month.withDayOfMonth(1);
        Payroll payroll = payrollRepo.findByEmployee_EmployeeIdAndPayrollMonth(
                desiredEmployee.getEmployeeId(), normalizedMonth).orElseThrow(
                ()-> new ResourceNotFoundException("No Payroll for employe id :",desiredEmployee.getEmployeeId())
        );

        return payrollToPayrollShowDTO(payroll);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasRole('ADMIN')")
    public PayrollOwnShowDTO employeePayrollAdmin( Long employeeId, LocalDate month){

        Employee desiredEmployee = employeeRepo.findById(employeeId).orElseThrow(
                ()-> new ResourceNotFoundException("no employee with id",employeeId)
        );


        LocalDate normalizedMonth = month.withDayOfMonth(1);
        Payroll payroll = payrollRepo.findByEmployee_EmployeeIdAndPayrollMonth(
                desiredEmployee.getEmployeeId(), normalizedMonth).orElseThrow(
                ()-> new ResourceNotFoundException("No Payroll for employe id :",desiredEmployee.getEmployeeId())
        );

        return payrollToPayrollShowDTO(payroll);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public List<PayrollOwnShowDTO> departmentPayrollForAMonth(User user, Long departmentId, LocalDate month){
        Employee employee = employeeService.checkEmployeeForUser(user);


        if(user.getRole() == RoleEnum.MANAGER &&
                !Objects.equals(departmentId, employee.getDepartment().getDepartmentId())){
            throw new AccessDeniedException("You cannot access payrolls from different departments");
        }

        LocalDate normalizedMonth = month.withDayOfMonth(1);

        return payrollRepo
                .findByEmployee_Department_DepartmentIdAndPayrollMonth(
                        departmentId,
                        normalizedMonth
                )
                .stream()
                .map(this::payrollToPayrollShowDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasRole('ADMIN')")
    public List<PayrollOwnShowDTO> allEmployeesPayrollsForMonthAdmin( LocalDate month){

        LocalDate normalizedMonth = month.withDayOfMonth(1);

        return payrollRepo
                .findByPayrollMonth(
                        normalizedMonth
                )
                .stream()
                .map(this::payrollToPayrollShowDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public PayrollOwnShowDTO showLatestPayroll(
            User user
    ) {
        Employee employee =
                employeeService.checkEmployeeForUser(user);

        Payroll payroll = payrollRepo
                .findFirstByEmployee_EmployeeIdOrderByPayrollMonthDesc(
                        employee.getEmployeeId()
                )
                .orElseThrow(
                        () -> new ResourceNotFoundException(
                                "No payroll exists for employee",
                                employee.getEmployeeId()
                        )
                );

        return payrollToPayrollShowDTO(payroll);
    }
}





