package com.em.em_backend.service;

import com.em.em_backend.dto.DashboardActivityShowDTO;
import com.em.em_backend.model.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import com.em.em_backend.repo.EmployeeRepo;
import com.em.em_backend.repo.PayrollRepo;
import com.em.em_backend.repo.ShiftRepo;
import com.em.em_backend.repo.VacationRepo;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;

@Service
public class DashboardService {

    private final EmployeeService employeeService;
    private final VacationRepo vacationRepo;
    private final EmployeeRepo employeeRepo;
    private final ShiftRepo shiftRepo;
    private final PayrollRepo payrollRepo;


    public DashboardService(EmployeeService employeeService, VacationRepo vacationRepo, EmployeeRepo employeeRepo, ShiftRepo shiftRepo, PayrollRepo payrollRepo) {
        this.employeeService = employeeService;
        this.vacationRepo = vacationRepo;
        this.employeeRepo = employeeRepo;
        this.shiftRepo = shiftRepo;
        this.payrollRepo = payrollRepo;
    }
//helper method
private DashboardActivityShowDTO shiftToDashboard(
        Shift shift
) {
    DashboardActivityShowDTO dto =
            new DashboardActivityShowDTO();

    dto.setActivityId(shift.getShiftId());
    dto.setActivityType("SHIFT");
    dto.setStatus(shift.getStatus());
    dto.setActivityDate(shift.getShiftDate());

    dto.setActivity(
            "Shift from " +
                    shift.getStartTime() +
                    " to " +
                    shift.getEndTime() +
                    "."
    );

    setEmployeeInformation(
            dto,
            shift.getEmployee()
    );

    return dto;
}
//helper method
private DashboardActivityShowDTO payrollToDashboard(
        Payroll payroll
) {
    DashboardActivityShowDTO dto =
            new DashboardActivityShowDTO();

    dto.setActivityId(payroll.getPayrollId());
    dto.setActivityType("PAYROLL");
    dto.setActivityDate(payroll.getPayrollMonth());
    dto.setStatus(StatusEnum.COMPLETED);

    dto.setActivity(
            "Payroll for " +
                    payroll.getPayrollMonth().getMonth() +
                    " " +
                    payroll.getPayrollMonth().getYear() +
                    "."
    );

    setEmployeeInformation(
            dto,
            payroll.getEmployee()
    );

    return dto;
}
//helper method
private DashboardActivityShowDTO vacationToDashboard(
        Vacation vacation
) {
    DashboardActivityShowDTO dto =
            new DashboardActivityShowDTO();

    dto.setActivityId(vacation.getVacationId());
    dto.setActivityType("VACATION");
    dto.setActivityDate(vacation.getRequestDate());
    dto.setStatus(vacation.getStatus());

    dto.setActivity(
            "Vacation from " +
                    vacation.getStartDate() +
                    " to " +
                    vacation.getEndDate() +
                    "."
    );

    setEmployeeInformation(
            dto,
            vacation.getEmployee()
    );

    return dto;
}

    @PreAuthorize("isAuthenticated()")
    public List<DashboardActivityShowDTO> showDashboardActivities(User user){
        Employee employee = employeeService.checkEmployeeForUser(user);
        Long employeeId = employee.getEmployeeId();
        List<DashboardActivityShowDTO> dtoList = new ArrayList<>();

        List<DashboardActivityShowDTO> vacationActivities =
                vacationRepo.findByEmployee_EmployeeId(employeeId)
                        .stream()
                        .map(this::vacationToDashboard)
                        .toList();

        List<DashboardActivityShowDTO> payrollActivities =
                payrollRepo.findByEmployee_EmployeeId(employeeId)
                        .stream()
                        .map(this::payrollToDashboard)
                        .toList();

        List<DashboardActivityShowDTO> shiftActivities =
                shiftRepo.findByEmployee_EmployeeId(employeeId)
                        .stream()
                        .map(this::shiftToDashboard)
                        .toList();

        return Stream.of(
                        vacationActivities,
                        payrollActivities,
                        shiftActivities
                )
                .flatMap(Collection::stream)
                .sorted(
                        Comparator.comparing(
                                DashboardActivityShowDTO::getActivityDate
                        ).reversed()
                )
                .toList();

    }

    @PreAuthorize("hasRole('ADMIN')")
    public List<DashboardActivityShowDTO> showAllDashboardActivitiesAdmin(){

        List<DashboardActivityShowDTO> dtoList = new ArrayList<>();

        List<DashboardActivityShowDTO> vacationActivities =
                vacationRepo.findAll()
                        .stream()
                        .map(this::vacationToDashboard)
                        .toList();

        List<DashboardActivityShowDTO> payrollActivities =
                payrollRepo.findAll()
                        .stream()
                        .map(this::payrollToDashboard)
                        .toList();

        List<DashboardActivityShowDTO> shiftActivities =
                shiftRepo.findAll()
                        .stream()
                        .map(this::shiftToDashboard)
                        .toList();

        return Stream.of(
                        vacationActivities,
                        payrollActivities,
                        shiftActivities
                )
                .flatMap(Collection::stream)
                .sorted(
                        Comparator.comparing(
                                DashboardActivityShowDTO::getActivityDate
                        ).reversed()
                )
                .toList();

    }

    //helper method
    private void setEmployeeInformation(
            DashboardActivityShowDTO dto,
            Employee employee
    ) {
        dto.setEmployeeId(employee.getEmployeeId());

        dto.setEmployeeName(
                employee.getFirstName() + " " +
                        employee.getLastName()
        );
    }





}
