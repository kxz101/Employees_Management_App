package service;

import model.*;
import org.springframework.stereotype.Service;
import repo.EmployeeRepo;
import repo.PayrollRepo;
import repo.ShiftRepo;
import repo.VacationRepo;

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
//    private ShiftSummaryDTO mapShiftSummary(Shift shift){
//        ShiftSummaryDTO dto = new ShiftSummaryDTO();
//
//        dto.setEmployeeFirstName(shift.getEmployee().getFirstName());
//        dto.setEmployeeLastName(shift.getEmployee().getLastName());
//        dto.setStatus(shift.getStatus());
//        dto.setShiftTime(shift.getShiftTime());
//        dto.setShiftDate(shift.getShiftDate());
//        dto.setEndTime(shift.getEndTime());
//        dto.setStartTime(shift.getStartTime());
//
//        return dto;
//    }





}
