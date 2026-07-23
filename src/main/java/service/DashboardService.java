package service;

import dto.DashboardActivityShowDTO;
import model.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import repo.EmployeeRepo;
import repo.PayrollRepo;
import repo.ShiftRepo;
import repo.VacationRepo;

import java.time.LocalDate;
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
    private DashboardActivityShowDTO shiftToDashboard(Shift shift){
        DashboardActivityShowDTO dto = new DashboardActivityShowDTO();

        dto.setActivityId(shift.getShiftId());
        dto.setActivityType("SHIFT");
        dto.setStatus(shift.getStatus());
        dto.setActivityDate(shift.getShiftDate());

        String activity = "Shift from "+shift.getStartTime()
                +" to "+shift.getEndTime()+".";
        dto.setActivity(activity);

        return dto;
    }
//helper method
    private DashboardActivityShowDTO payrollToDashboard(Payroll payroll){
        DashboardActivityShowDTO dto = new DashboardActivityShowDTO();

        dto.setActivityId(payroll.getPayrollId());
        dto.setActivityType("PAYROLL");
        dto.setActivityDate(payroll.getPayrollMonth());
        dto.setStatus(StatusEnum.COMPLETED);

        String activity = "Payroll of Month : "+payroll.getPayrollMonth().getMonthValue()+"/"
                +payroll.getPayrollMonth().getYear()+".";
        dto.setActivity(activity);

        return dto;
    }
//helper method
    private DashboardActivityShowDTO vacationToDashboard(Vacation vacation){
        DashboardActivityShowDTO dto = new DashboardActivityShowDTO();

        dto.setActivityId(vacation.getVacationId());
        dto.setActivityType("VACATION");
        dto.setActivityDate(vacation.getRequestDate());
        dto.setStatus(vacation.getStatus());

        String activity = "Vacation from "+vacation.getStartDate()+" to "
                +vacation.getEndDate()+".";
        dto.setActivity(activity);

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





}
