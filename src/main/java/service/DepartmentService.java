package service;

import dto.DepartmentEmployeeDTO;
import model.Employee;
import org.springframework.stereotype.Service;
import repo.DepartmentRepo;
import repo.EmployeeRepo;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepo departmentRepo;
    private final EmployeeRepo employeeRepo;

    public DepartmentService(DepartmentRepo departmentRepo, EmployeeRepo employeeRepo) {
        this.departmentRepo = departmentRepo;
        this.employeeRepo = employeeRepo;
    }

    public List<DepartmentEmployeeDTO> showDepartment(Long departmentId){

        List<DepartmentEmployeeDTO> departmentEmployeeDTOList = new ArrayList<>();
        List<Employee> departmentEmployees = employeeRepo.findByDepartment_DepartmentId(departmentId);


        for(Employee employee : departmentEmployees){

            DepartmentEmployeeDTO departmentEmployeeDTO = new DepartmentEmployeeDTO();

            departmentEmployeeDTO.setDepartmentId(employee.getDepartment().getDepartmentId());
            departmentEmployeeDTO.setDepartmentName(employee.getDepartment().getDepartmentName());
            departmentEmployeeDTO.setLocation(employee.getDepartment().getLocation());
            departmentEmployeeDTO.setEmployeeFirstName(employee.getFirstName());
            departmentEmployeeDTO.setEmployeeLastName(employee.getLastName());

            departmentEmployeeDTOList.add(departmentEmployeeDTO);

        }

        return departmentEmployeeDTOList;

    }

    public List<DepartmentEmployeeDTO> showAllDepartments() {

        List<Employee> employeeList = employeeRepo.findAll();
        List<DepartmentEmployeeDTO> departmentEmployeeDTOList = new ArrayList<>();

        for(Employee employee : employeeList){
            DepartmentEmployeeDTO departmentEmployeeDTO = new DepartmentEmployeeDTO();

            departmentEmployeeDTO.setDepartmentId(employee.getDepartment().getDepartmentId());
            departmentEmployeeDTO.setDepartmentName(employee.getDepartment().getDepartmentName());
            departmentEmployeeDTO.setLocation(employee.getDepartment().getLocation());
            departmentEmployeeDTO.setEmployeeLastName(employee.getLastName());
            departmentEmployeeDTO.setEmployeeFirstName(employee.getFirstName());

            departmentEmployeeDTOList.add(departmentEmployeeDTO);
        }

        departmentEmployeeDTOList.sort(
                Comparator.comparing(DepartmentEmployeeDTO::getDepartmentId)
                        .thenComparing(DepartmentEmployeeDTO::getEmployeeLastName)
                        .thenComparing(DepartmentEmployeeDTO::getEmployeeFirstName)
        );

        return departmentEmployeeDTOList;
    }


}
