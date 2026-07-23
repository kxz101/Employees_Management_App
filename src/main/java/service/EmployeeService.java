package service;

import dto.ColleaguesShowDTO;
import dto.EmployeeCreateDTO;
import dto.EmployeeShowDTO;
import model.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import repo.*;

import java.util.List;

@Service
public class EmployeeService {

    private final EmployeeRepo employeeRepo;
    private final DepartmentRepo departmentRepo;



    public EmployeeService(EmployeeRepo employeeRepo, DepartmentRepo departmentRepo)
                            {
        this.employeeRepo = employeeRepo;
        this.departmentRepo = departmentRepo;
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
    private EmployeeShowDTO employeeToEmployeeShowDTO(Employee employee){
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

    @PreAuthorize("hasRole('ADMIN')")
    public void createEmployee(EmployeeCreateDTO dto){
        Employee newEmployee = new Employee();

        newEmployee.setFirstName(dto.getFirstName());
        newEmployee.setLastName(dto.getLastName());
        newEmployee.setBirthday(dto.getBirthday());
        newEmployee.setAddress(dto.getAddress());
        newEmployee.setPhoneNumber(dto.getPhoneNumber());
        newEmployee.setIban(dto.getIban());
        newEmployee.setHireDate(dto.getHireDate());

        employeeRepo.save(newEmployee);
    }



}
