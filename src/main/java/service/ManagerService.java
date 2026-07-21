package service;

import dto.VacationShowDTO;
import model.*;
import org.springframework.stereotype.Service;
import repo.*;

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

    public void registerEmployee(EmployeeCreateDTO dto) {

        Employee employee = new Employee();
        employee.setFirstName(dto.getFirstName());
        employee.setLastName(dto.getLastName());
        employee.setBirthday(dto.getBirthday());
        employee.setAddress(dto.getAddress());
        employee.setPhoneNumber(dto.getPhoneNumber());
        employee.setIban(dto.getIban());
        employee.setHireDate(dto.getHireDate());

        Department department = departmentRepo.findById(dto.getDepartmentId()).orElseThrow();
        employee.setDepartment(department);

        employeeRepo.save(employee);
    }

    public List<VacationShowDTO> showVacations(int month){
        List<VacationShowDTO> vacationShowDTOList =new ArrayList<>();
        List<Vacation> vacationList = vacationRepo.findAll();

        for(Vacation vacation : vacationList){
            VacationShowDTO vacationShowDTO = new VacationShowDTO();
            if(vacation.getStartDate().getMonthValue() == month ){
                vacationShowDTO.setVacationId(vacation.getVacationId());
                vacationShowDTO.setEmployeeId(vacation.getEmployee().getEmployeeId());
                vacationShowDTO.setEmployeeFirstName(vacation.getEmployee().getFirstName());
                vacationShowDTO.setEmployeeLastName(vacation.getEmployee().getLastName());
                vacationShowDTO.setRequestDate(vacation.getRequestDate());
                vacationShowDTO.setStartDate(vacation.getStartDate());
                vacationShowDTO.setEndDate(vacation.getEndDate());
                vacationShowDTO.setDuration(vacation.getDuration());
                vacationShowDTO.setApprovedBy(vacation.getApprovedBy());
            }
            if (vacationShowDTO.getStartDate() == null){
                vacationShowDTOList.add(vacationShowDTO);
            }
        }
        return vacationShowDTOList;
    }

    public boolean employeeExist(Long employeeId){
        Optional<Employee> employee = employeeRepo.findById(employeeId);

        if(employee.isPresent())
            return true;
        else
            return false;
    }


    //approve or decline vacation request
    public boolean approveVacation(){

        return false;
    }

    // to have a look over the shift schedule for the said month
    public List<Shift> shiftSchedule(int month){

    }

    public List<Employee> departmentEmployees(){

    }
}
