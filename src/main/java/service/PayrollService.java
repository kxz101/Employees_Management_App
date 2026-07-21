package service;

import dto.PayrollOwnShowDTO;
import model.Employee;
import model.Payroll;
import model.Shift;
import model.TaxClass;
import org.springframework.stereotype.Service;
import repo.EmployeeRepo;
import repo.PayrollRepo;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.util.List;

@Service
public class PayrollService {


    private final EmployeeRepo employeeRepo;
    private final PayrollRepo payrollRepo;

    public PayrollService(EmployeeRepo employeeRepo, PayrollRepo payrollRepo) {
        this.employeeRepo = employeeRepo;
        this.payrollRepo = payrollRepo;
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


    public PayrollOwnShowDTO showOnePayroll(Long employeeId, LocalDate month){
        Employee employee = employeeRepo.findById(employeeId).orElseThrow();
        PayrollOwnShowDTO payrollOwnShowDTO = new PayrollOwnShowDTO();
        Payroll payroll = payrollRepo.findByEmployeeEmployeeIdAndPayrollMonth(employeeId,month).orElseThrow();

        payrollOwnShowDTO.setDepartmentName(employee.getDepartment().getDepartmentName());
        payrollOwnShowDTO.setFirstName(employee.getFirstName());
        payrollOwnShowDTO.setLastName(employee.getLastName());
        payrollOwnShowDTO.setHourlyRate(employee.getHourlyRate());

        payrollOwnShowDTO.setWorkedHours(payroll.getWorkedHours());
        payrollOwnShowDTO.setGrossWage(calcGrossWage(payroll));
        payrollOwnShowDTO.setTaxRate(getTaxRate(payroll.getTaxClass()));
        payrollOwnShowDTO.setNetWage(calcNetWage(payroll));

        return payrollOwnShowDTO;

    }

}





