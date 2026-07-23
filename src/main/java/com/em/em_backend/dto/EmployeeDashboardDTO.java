package com.em.em_backend.dto;

import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class EmployeeDashboardDTO {

    private String firstName;
    private String departmentName;

    private ShiftDashboardDTO nextShift;
    private List<ShiftDashboardDTO> upcomingShifts;

    private long pendingVacationCount;
    private VacationDashboardDTO nextApprovedVacation;

    private LocalDate latestPayrollMonth;
}
