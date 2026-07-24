package com.em.em_backend.controller;

import com.em.em_backend.dto.ColleaguesShowDTO;
import com.em.em_backend.dto.EmployeeCreateDTO;
import com.em.em_backend.dto.EmployeeShowDTO;
import com.em.em_backend.model.User;
import com.em.em_backend.service.EmployeeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(
            EmployeeService employeeService
    ) {
        this.employeeService = employeeService;
    }


    @GetMapping("/me")
    public EmployeeShowDTO showOwnEmployee(
            @AuthenticationPrincipal User currentUser
    ) {
        return employeeService.showOwnEmployee(currentUser);
    }


    @GetMapping("/colleagues")
    public List<ColleaguesShowDTO> showDepartmentColleagues(
            @AuthenticationPrincipal User currentUser
    ) {
        return employeeService.showDepartmentColleagues(
                currentUser
        );
    }


    @GetMapping("/managers/department")
    public List<EmployeeShowDTO> showDepartmentEmployees(
            @AuthenticationPrincipal User currentUser
    ) {
        return employeeService.showDepartmentEmployees(
                currentUser
        );
    }


    @GetMapping("/admins/all")
    public List<EmployeeShowDTO> showAllEmployees() {
        return employeeService.showAllEmployeesADMIN();
    }


    @GetMapping("/search")
    public List<ColleaguesShowDTO> searchEmployees(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(defaultValue = "")
            String firstName,
            @RequestParam(defaultValue = "")
            String lastName
    ) {
        return employeeService.searchEmployee(
                currentUser,
                firstName,
                lastName
        );
    }


    //only admin can create empolyee
    @PostMapping("/admins/create")
    public ResponseEntity<Void> createEmployee(
            @Valid @RequestBody EmployeeCreateDTO dto,
            @AuthenticationPrincipal User currentUser,
            Authentication authentication
    ) {
        UUID sessionId = extractSessionId(authentication);

        employeeService.createEmployee(
                dto,
                currentUser,
                sessionId
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .build();
    }

    private UUID extractSessionId(
            Authentication authentication
    ) {
        Object details = authentication.getDetails();

        if (!(details instanceof UUID sessionId)) {
            throw new IllegalStateException(
                    "Authenticated session ID is missing"
            );
        }

        return sessionId;
    }

}
