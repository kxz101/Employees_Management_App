package com.em.em_backend.service;

import com.em.em_backend.dto.ShiftCreateDTO;
import com.em.em_backend.dto.ShiftShowDTO;
import com.em.em_backend.exception.ResourceNotFoundException;
import com.em.em_backend.model.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.em.em_backend.repo.EmployeeRepo;
import com.em.em_backend.repo.ShiftRepo;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Service
public class ShiftService {

    private final ShiftRepo shiftRepo;
    private final EmployeeRepo employeeRepo;
    private final EmployeeService employeeService;
    private final SessionLimitService sessionLimitService;
    private final DatabaseLimitService databaseLimitService;

    public ShiftService(ShiftRepo shiftRepo, EmployeeRepo employeeRepo, EmployeeService employeeService, SessionLimitService sessionLimitService, DatabaseLimitService databaseLimitService) {
        this.shiftRepo = shiftRepo;
        this.employeeRepo = employeeRepo;
        this.employeeService = employeeService;
        this.sessionLimitService = sessionLimitService;
        this.databaseLimitService = databaseLimitService;
    }


    public BigDecimal shiftTimeCalc(Shift shift){

        Duration duration = Duration.between(shift.getStartTime(), shift.getEndTime());

        BigDecimal shiftMinutes = BigDecimal.valueOf(duration.toMinutes());
        BigDecimal sixtyMinutes = BigDecimal.valueOf(60);

        //returns hours in big decimal
        return shiftMinutes.divide(sixtyMinutes, 2, RoundingMode.HALF_UP);

    }

    public BigDecimal monthlyHours(List<Shift> shiftList, int month){

        BigDecimal sum = BigDecimal.valueOf(0);
        for(Shift shift : shiftList) {
            if(shift.getShiftDate().getMonthValue() == month) {
                sum = sum.add(shiftTimeCalc(shift));
            }
        }

        return sum;
    }

    @Transactional
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public void createShift(User currentUser, ShiftCreateDTO dto, UUID sessionId){
        Employee employee =
                employeeService.checkEmployeeForUser(currentUser);
        Shift shift = new Shift();

        Employee shiftEmployee = employeeRepo.findById(dto.getEmployeeId()).orElseThrow(
                ()-> new ResourceNotFoundException("no employee with id ", dto.getEmployeeId())
        );

        databaseLimitService.ensureCanCreate(
                RecordType.SHIFT
        );

        if(currentUser.getRole() == RoleEnum.MANAGER) {
            if (!Objects.equals(employee.getDepartment().getDepartmentId(), shiftEmployee.getDepartment().getDepartmentId())) {
                throw new AccessDeniedException("Can't create shift for another department's worker");
            }
        }

        if (dto.getStartTime() == null
                || dto.getEndTime() == null
                || !dto.getEndTime().isAfter(dto.getStartTime())) {
            throw new IllegalArgumentException(
                    "End time must be after start time"
            );
        }

        if (dto.getShiftDate() == null) {
            throw new IllegalArgumentException(
                    "Shift date is required"
            );
        }
        shift.setEmployee(shiftEmployee);
        shift.setShiftDate(dto.getShiftDate());
        shift.setStartTime(dto.getStartTime());
        shift.setEndTime(dto.getEndTime());
        shift.setShiftTime(shiftTimeCalc(shift));
        shift.setStatus(StatusEnum.PENDING);

        sessionLimitService.consumeCreation(
                sessionId,
                currentUser
        );

        shiftRepo.save(shift);
    }


    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public List<ShiftShowDTO> viewOwnShifts(User currentUser) {
        Employee employee =
                employeeService.checkEmployeeForUser(currentUser);

        return shiftRepo
                .findByEmployee_EmployeeId(
                        employee.getEmployeeId()
                )
                .stream()
                .map(this::mapToShiftShowDTO)
                .toList();
    }

    //helper method
    private ShiftShowDTO mapToShiftShowDTO(Shift shift) {
        ShiftShowDTO dto = new ShiftShowDTO();

        dto.setShiftId(shift.getShiftId());
        dto.setEmployeeId(shift.getEmployee().getEmployeeId());
        dto.setEmployeeFirstName(shift.getEmployee().getFirstName());
        dto.setEmployeeLastName(shift.getEmployee().getLastName());
        dto.setShiftDate(shift.getShiftDate());
        dto.setStartTime(shift.getStartTime());
        dto.setEndTime(shift.getEndTime());
        dto.setShiftTime(shift.getShiftTime());
        dto.setStatus(shift.getStatus());

        return dto;
    }

    @Transactional(readOnly = true)
    @PreAuthorize("isAuthenticated()")
    public List<ShiftShowDTO> viewDepartmentShifts(User currentUser){
        Employee employee =
                employeeService.checkEmployeeForUser(currentUser);

        return shiftRepo
                .findByEmployee_Department_DepartmentId(
                        employee.getDepartment().getDepartmentId()
                )
                .stream()
                .map(this::mapToShiftShowDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasRole('ADMIN')")
    public List<ShiftShowDTO> viewAllDepartmentsShiftsAdmin(User currentUser){

        return shiftRepo.findAll()
                .stream()
                .sorted(
                        Comparator
                                .comparing(
                                        (Shift shift) ->
                                                shift.getEmployee()
                                                        .getDepartment()
                                                        .getDepartmentId()
                                )
                                .thenComparing(Shift::getShiftDate)
                                .thenComparing(Shift::getStartTime)
                )
                .map(this::mapToShiftShowDTO)
                .toList();
    }



}
