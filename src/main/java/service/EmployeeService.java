package service;

import dto.ShiftCreateDTO;
import model.*;
import org.springframework.stereotype.Service;
import repo.*;

@Service
public class EmployeeService {

    private final EmployeeRepo employeeRepo;
    private final DepartmentRepo departmentRepo;
    private final ShiftRepo shiftRepo;
    private final VacationRepo vacationRepo;

    private final ShiftService shiftService;


    public EmployeeService(EmployeeRepo employeeRepo, DepartmentRepo departmentRepo,
                           ShiftRepo shiftRepo, VacationRepo vacationRepo, ShiftService shiftService) {
        this.employeeRepo = employeeRepo;
        this.departmentRepo = departmentRepo;
        this.shiftRepo = shiftRepo;
        this.vacationRepo = vacationRepo;
        this.shiftService = shiftService;
    }

    //helper method
    public Employee checkEmployeeForUser(User currentUser) {
        Employee employee = currentUser.getEmployee();

        if (employee == null) {
            throw new IllegalStateException(
                    "The authenticated user is not linked to an employee"
            );
        }
        return employee;
    }





}
