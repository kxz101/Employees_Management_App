package com.em.em_backend.service;

import com.em.em_backend.dto.ColleaguesShowDTO;
import com.em.em_backend.dto.EmployeeCreateDTO;
import com.em.em_backend.dto.EmployeeShowDTO;
import com.em.em_backend.exception.ResourceNotFoundException;
import com.em.em_backend.model.Employee;
import com.em.em_backend.model.RecordType;
import com.em.em_backend.model.User;
import com.em.em_backend.repo.DepartmentRepo;
import com.em.em_backend.repo.EmployeeRepo;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class EmployeeService {

    private final EmployeeRepo employeeRepo;
    private final DepartmentRepo departmentRepo;
    private final SessionLimitService sessionLimitService;
    private final DatabaseLimitService databaseLimitService;



    public EmployeeService(EmployeeRepo employeeRepo, DepartmentRepo departmentRepo, SessionLimitService sessionLimitService, DatabaseLimitService databaseLimitService)
                            {
        this.employeeRepo = employeeRepo;
        this.departmentRepo = departmentRepo;
        this.sessionLimitService = sessionLimitService;
        this.databaseLimitService = databaseLimitService;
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

    //helper method
    private EmployeeShowDTO employeeToEmployeeShowDTO(
            Employee employee
    ) {
        EmployeeShowDTO dto = new EmployeeShowDTO();

        dto.setEmployeeId(employee.getEmployeeId());
        dto.setFirstName(employee.getFirstName());
        dto.setLastName(employee.getLastName());
        dto.setBirthday(employee.getBirthday());
        dto.setAddress(employee.getAddress());
        dto.setPhoneNumber(employee.getPhoneNumber());
        dto.setIban(employee.getIban());
        dto.setHourlyRate(employee.getHourlyRate());
        dto.setHireDate(employee.getHireDate());
        dto.setDepartmentId(employee.getDepartment().getDepartmentId());
        dto.setDepartmentName(employee.getDepartment().getDepartmentName());

        return dto;
    }

    //helper
    private ColleaguesShowDTO employeeToColleague(Employee employee){
        ColleaguesShowDTO dto = new ColleaguesShowDTO();

        dto.setFirstName(employee.getFirstName());
        dto.setLastName(employee.getLastName());
        dto.setPhoneNumber(employee.getPhoneNumber());
        dto.setDepartmentName(employee.getDepartment().getDepartmentName());

        return dto;
    }



    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public EmployeeShowDTO showOwnEmployee(User user){
        Employee employee = checkEmployeeForUser(user);
        return employeeToEmployeeShowDTO(employee);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public List<ColleaguesShowDTO> showDepartmentColleagues(User user){
        Employee employee = checkEmployeeForUser(user);

        return employeeRepo.findByDepartment_DepartmentId(
                        employee.getDepartment().getDepartmentId()
                )
                .stream()
                .map(this::employeeToColleague)
                .toList();
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasRole('MANAGER')")
    public List<EmployeeShowDTO> showDepartmentEmployees(User user){
        Employee employee = checkEmployeeForUser(user);

        return employeeRepo.findByDepartment_DepartmentId(
                        employee.getDepartment().getDepartmentId()
                )
                .stream()
                .map(this::employeeToEmployeeShowDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasRole('ADMIN')")
    public List<EmployeeShowDTO> showAllEmployeesADMIN(){
        return employeeRepo.findAll()
                .stream()
                .map(this::employeeToEmployeeShowDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public List<ColleaguesShowDTO> searchEmployee(User user, String firstName, String lastName){
        Employee employee = checkEmployeeForUser(user);

        return employeeRepo
                .findByDepartment_DepartmentIdAndFirstNameContainingIgnoreCaseAndLastNameContainingIgnoreCase(
                        employee.getDepartment().getDepartmentId(),
                        firstName,
                        lastName
                )
                .stream()
                .map(this::employeeToColleague)
                .toList();
    }


    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public void createEmployee(EmployeeCreateDTO dto, User user, UUID sessionId){
        Employee newEmployee = new Employee();

        databaseLimitService.ensureCanCreate(
                RecordType.EMPLOYEE
        );

        newEmployee.setFirstName(dto.getFirstName());
        newEmployee.setLastName(dto.getLastName());
        newEmployee.setBirthday(dto.getBirthday());
        newEmployee.setAddress(dto.getAddress());
        newEmployee.setPhoneNumber(dto.getPhoneNumber());
        newEmployee.setIban(dto.getIban());
        newEmployee.setHireDate(dto.getHireDate());
        newEmployee.setDepartment(departmentRepo.findById(
                dto.getDepartmentId()).orElseThrow(
                        ()-> new ResourceNotFoundException("no department with id",dto.getDepartmentId()))
        );
        newEmployee.setHourlyRate(dto.getHourlyRate());


        sessionLimitService.consumeCreation(
                sessionId,
                user
        );

        employeeRepo.save(newEmployee);
    }



}
