package service;

import dto.VacationRequestDTO;
import dto.VacationShowDTO;
import exception.ResourceNotFoundException;
import model.*;
import org.jspecify.annotations.NonNull;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import repo.EmployeeRepo;
import repo.VacationRepo;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Service
public class VacationService {

    private final EmployeeRepo employeeRepo;
    private final VacationRepo vacationRepo;
    private final EmployeeService employeeService;

    public VacationService(EmployeeRepo employeeRepo, VacationRepo vacationRepo, EmployeeService employeeService) {
        this.employeeRepo = employeeRepo;
        this.vacationRepo = vacationRepo;
        this.employeeService = employeeService;
    }

    public Long calcDuration(@NonNull Vacation vacation) {
        return ChronoUnit.DAYS.between(vacation.getStartDate(),vacation.getEndDate());
    }


    @PreAuthorize("isAuthenticated()")
    public void submitVacationRequest(VacationRequestDTO dto) {
        Vacation vacation = new Vacation();

        vacation.setEmployee(employeeRepo.findById(dto.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Employee", dto.getEmployeeId()
                )
        ));

        vacation.setRequestDate(dto.getRequestDate());
        vacation.setStartDate(dto.getStartDate());
        vacation.setEndDate(dto.getEndDate());
        vacation.setStatus(StatusEnum.PENDING);

        Long duration = calcDuration(vacation);
        vacation.setDuration(duration);

        vacationRepo.save(vacation);

    }

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public List<VacationShowDTO> viewOwnVacationRequests(User currentUser){

        Employee employee = employeeService.checkEmployeeForUser(currentUser);

        List<VacationShowDTO> vacationShowDTOList = new ArrayList<>();
        List<Vacation> vacationList;

        vacationList = vacationRepo.findByEmployee_EmployeeId(employee.getEmployeeId());

        for (Vacation v : vacationList){
            vacationShowDTOList.add(putVacationIntoShowFormat(v));
        }
        return vacationShowDTOList;
    }

    //helper method
    private VacationShowDTO putVacationIntoShowFormat(Vacation v){
        VacationShowDTO vacationShowDTO = new VacationShowDTO();

        vacationShowDTO.setVacationId(v.getVacationId());
        vacationShowDTO.setEmployeeId(v.getEmployee().getEmployeeId());
        vacationShowDTO.setEmployeeFirstName(v.getEmployee().getFirstName());
        vacationShowDTO.setEmployeeLastName(v.getEmployee().getLastName());
        vacationShowDTO.setRequestDate(v.getRequestDate());
        vacationShowDTO.setStartDate(v.getStartDate());
        vacationShowDTO.setEndDate(v.getEndDate());
        vacationShowDTO.setDuration(v.getDuration());
        vacationShowDTO.setApprovedBy(v.getReviewedBy().getFirstName()+" "+v.getReviewedBy().getLastName());
        vacationShowDTO.setStatusId(v.getStatus());

        return vacationShowDTO;
    }



    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public List<VacationShowDTO> viewDepartmentVacationRequests(User currentUser) {
        Employee employee = employeeService.checkEmployeeForUser(currentUser);

        List<VacationShowDTO> vacationShowDTOList = new ArrayList<>();
        List<Vacation> vacationList = vacationRepo
                .findByEmployee_DepartmentId(employee.getDepartment().getDepartmentId());

        for (Vacation v : vacationList){
            vacationShowDTOList.add(putVacationIntoShowFormat(v));
        }
        return vacationShowDTOList;
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public void reviewVacationRequest(User currentUser, Long vacationId, boolean yes){
        Employee employee = employeeService.checkEmployeeForUser(currentUser);
        Vacation vacation = vacationRepo.findById(vacationId).orElseThrow(
                ()-> new ResourceNotFoundException("There's no vacation with this ID: ", vacationId)
        );

        if(currentUser.getRole() == RoleEnum.MANAGER) {
            if (!Objects.equals(employee.getDepartment().getDepartmentId(), vacation.getEmployee().getDepartment().getDepartmentId())) {
                throw new AccessDeniedException(
                        "You cannot process vacation requests from another department"
                );
            }
        }

        if (Objects.equals(
                employee.getEmployeeId(),
                vacation.getEmployee().getEmployeeId()
        )) {
            throw new AccessDeniedException(
                    "You cannot review your own vacation request"
            );
        }

        if(vacation.getStatus() != StatusEnum.PENDING){
            throw new IllegalStateException(
                    "Only pending vacation requests can be processed."
            );
        }
        if (yes){

            vacation.setStatus(StatusEnum.APPROVED);
        } else {
            vacation.setStatus(StatusEnum.DECLINED);
        }
        vacation.setReviewedBy(employee);
        vacationRepo.save(vacation);

    }



}
