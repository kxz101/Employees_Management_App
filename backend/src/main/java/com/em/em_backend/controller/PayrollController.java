package com.em.em_backend.controller;

import com.em.em_backend.dto.PayrollOwnShowDTO;
import com.em.em_backend.model.User;
import com.em.em_backend.service.PayrollService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.List;

@RestController
@RequestMapping("/api/payrolls")
public class PayrollController {

    private final PayrollService payrollService;

    public PayrollController(
            PayrollService payrollService
    ) {
        this.payrollService = payrollService;
    }

    @GetMapping("/me")
    public PayrollOwnShowDTO showOwnPayroll(
            @AuthenticationPrincipal User currentUser,
            @RequestParam String month
    ) {
        return payrollService.showOnePayroll(
                currentUser,
                parseMonth(month)
        );
    }


    @GetMapping("/managers/employees/{employeeId}")
    public PayrollOwnShowDTO showEmployeePayroll(
            @AuthenticationPrincipal User currentUser,
            @PathVariable Long employeeId,
            @RequestParam String month
    ) {
        return payrollService.employeePayroll(
                currentUser,
                employeeId,
                parseMonth(month)
        );
    }


    @GetMapping("/managers/departments/{departmentId}")
    public List<PayrollOwnShowDTO> showDepartmentPayrolls(
            @AuthenticationPrincipal User currentUser,
            @PathVariable Long departmentId,
            @RequestParam String month
    ) {
        return payrollService.departmentPayrollForAMonth(
                currentUser,
                departmentId,
                parseMonth(month)
        );
    }


    @GetMapping("/admins/all")
    public List<PayrollOwnShowDTO> showAllPayrolls(
            @RequestParam String month
    ) {
        return payrollService
                .allEmployeesPayrollsForMonthAdmin(
                        parseMonth(month)
                );
    }

    private LocalDate parseMonth(String month) {
        try {
            return YearMonth.parse(month).atDay(1);
        } catch (DateTimeParseException exception) {
            throw new IllegalArgumentException(
                    "Month must use the format yyyy-MM"
            );
        }
    }

    @GetMapping("/me/latest")
    public PayrollOwnShowDTO showLatestOwnPayroll(
            @AuthenticationPrincipal User currentUser
    ) {
        return payrollService.showLatestPayroll(
                currentUser
        );
    }
}