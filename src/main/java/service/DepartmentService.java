package service;

import dto.DepartmentCreateDTO;
import dto.DepartmentEmployeeDTO;
import exception.ResourceNotFoundException;
import model.Department;
import model.Employee;
import model.RoleEnum;
import model.User;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import repo.DepartmentRepo;
import repo.EmployeeRepo;
import repo.UserRepo;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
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

    }


}
