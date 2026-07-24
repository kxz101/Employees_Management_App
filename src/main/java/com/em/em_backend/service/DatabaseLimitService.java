package com.em.em_backend.service;

import com.em.em_backend.exception.DatabaseRecordLimitException;
import com.em.em_backend.model.RecordType;
import com.em.em_backend.repo.*;
import org.springframework.stereotype.Service;

@Service
public class DatabaseLimitService {

    private static final long MAX_USERS = 50;
    private static final long MAX_EMPLOYEES = 50;
    private static final long MAX_SHIFTS = 200;
    private static final long MAX_PAYROLLS = 100;
    private static final long MAX_VACATIONS = 100;
    private static final long MAX_DEPARTMENTS = 15;

    private final UserRepo userRepo;
    private final EmployeeRepo employeeRepo;
    private final ShiftRepo shiftRepo;
    private final PayrollRepo payrollRepo;
    private final VacationRepo vacationRepo;
    private final DepartmentRepo departmentRepo;

    public DatabaseLimitService(
            UserRepo userRepo,
            EmployeeRepo employeeRepo,
            ShiftRepo shiftRepo,
            PayrollRepo payrollRepo,
            VacationRepo vacationRepo, DepartmentRepo departmentRepo
    ) {
        this.userRepo = userRepo;
        this.employeeRepo = employeeRepo;
        this.shiftRepo = shiftRepo;
        this.payrollRepo = payrollRepo;
        this.vacationRepo = vacationRepo;
        this.departmentRepo = departmentRepo;
    }

    public void ensureCanCreate(RecordType type) {

        long currentCount = switch (type) {
            case USER -> userRepo.count();
            case EMPLOYEE -> employeeRepo.count();
            case SHIFT -> shiftRepo.count();
            case PAYROLL -> payrollRepo.count();
            case VACATION -> vacationRepo.count();
            case DEPARTMENT -> departmentRepo.count();
        };

        long maximum = switch (type) {
            case USER -> MAX_USERS;
            case EMPLOYEE -> MAX_EMPLOYEES;
            case SHIFT -> MAX_SHIFTS;
            case PAYROLL -> MAX_PAYROLLS;
            case VACATION -> MAX_VACATIONS;
            case DEPARTMENT -> MAX_DEPARTMENTS;
        };

        if (currentCount >= maximum) {
            throw new DatabaseRecordLimitException(
                    "Maximum number of " +
                            type.name().toLowerCase() +
                            " records has been reached"
            );
        }
    }
}
