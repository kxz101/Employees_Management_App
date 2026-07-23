package com.em.em_backend.service;

import com.em.em_backend.dto.DepartmentCreateDTO;
import com.em.em_backend.exception.ResourceNotFoundException;
import com.em.em_backend.model.Department;
import com.em.em_backend.model.Employee;
import com.em.em_backend.model.RoleEnum;
import com.em.em_backend.model.User;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import com.em.em_backend.repo.DepartmentRepo;
import com.em.em_backend.repo.EmployeeRepo;
import com.em.em_backend.repo.UserRepo;
import org.springframework.transaction.annotation.Transactional;

import java.util.Objects;

@Service
public class DepartmentService {

    private final DepartmentRepo departmentRepo;
    private final EmployeeRepo employeeRepo;
    private final UserRepo userRepo;

    public DepartmentService(DepartmentRepo departmentRepo, EmployeeRepo employeeRepo, UserRepo userRepo) {
        this.departmentRepo = departmentRepo;
        this.employeeRepo = employeeRepo;
        this.userRepo = userRepo;
    }



    @PreAuthorize("hasRole('ADMIN')")
    public void createDepartment(DepartmentCreateDTO dto){
        Department department = new Department();

        department.setDepartmentName(dto.getDepartmentName());
        department.setLocation(dto.getLocation());
        department.setPhoneNumber(dto.getPhoneNumber());
        department.setEmail(dto.getEmail());

        departmentRepo.save(department);
    }

    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public void assignManager(Long departmentId, Long employeeId){

        Employee employee = employeeRepo.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException(
                                "Employee", employeeId
                        )
                );

        User user = userRepo.findByEmployee_EmployeeId(employeeId).orElseThrow(
                ()-> new ResourceNotFoundException("No such employee for the id: ", employeeId)
        );


        if (user.getRole() == RoleEnum.ADMIN) {
            throw new IllegalStateException(
                    "An administrator cannot be assigned as a department manager"
            );
        }

        Department department = departmentRepo.findById(departmentId)
                .orElseThrow(
                        () -> new ResourceNotFoundException(
                                "Department",
                                departmentId));

        if (departmentRepo.existsByManager_EmployeeId(employeeId)) {
            throw new IllegalStateException(
                    "This employee already manages a department");
        }

        if (!Objects.equals(
                employee.getDepartment().getDepartmentId(),
                departmentId
        )) {
            throw new IllegalStateException(
                    "The employee does not belong to this department");
        }

        if (department.getManager() != null) {
            throw new IllegalStateException(
                    "This department already has a manager");
        }

        department.setManager(employee);
        user.setRole(RoleEnum.MANAGER);

        departmentRepo.save(department);
        userRepo.save(user);

    }


}
