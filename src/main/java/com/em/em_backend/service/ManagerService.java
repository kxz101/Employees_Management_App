package com.em.em_backend.service;

import com.em.em_backend.dto.EmployeeCreateDTO;
import com.em.em_backend.dto.VacationShowDTO;
import com.em.em_backend.model.Department;
import com.em.em_backend.model.Employee;
import com.em.em_backend.model.Shift;
import com.em.em_backend.model.Vacation;
import com.em.em_backend.repo.*;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class ManagerService {

    private final EmployeeRepo employeeRepo;
    private final PayrollRepo payrollRepo;
    private final VacationRepo vacationRepo;
    private final UserRepo userRepo;
    private final DepartmentRepo departmentRepo;



    public ManagerService(EmployeeRepo employeeRepo, PayrollRepo payrollRepo, VacationRepo vacationRepo, UserRepo userRepo, DepartmentRepo departmentRepo) {
        this.employeeRepo = employeeRepo;
        this.payrollRepo = payrollRepo;
        this.vacationRepo = vacationRepo;
        this.userRepo = userRepo;
        this.departmentRepo = departmentRepo;
    }




}
