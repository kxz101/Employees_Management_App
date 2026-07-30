package com.em.em_backend.controller;

import com.em.em_backend.dto.DepartmentCreateDTO;
import com.em.em_backend.model.User;
import com.em.em_backend.service.DepartmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import com.em.em_backend.dto.DepartmentCreateDTO;
import com.em.em_backend.dto.DepartmentShowDTO;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/departments")
public class DepartmentController {

    private final DepartmentService departmentService;

    public DepartmentController(
            DepartmentService departmentService
    ) {
        this.departmentService = departmentService;
    }

    @GetMapping("/admins/all")
    public List<DepartmentShowDTO> showAllDepartments() {
        return departmentService.showAllDepartments();
    }

    @PostMapping("/admins/create")
    public ResponseEntity<Void> createDepartment(
            @Valid @RequestBody DepartmentCreateDTO dto,
            @AuthenticationPrincipal User currentUser,
            Authentication authentication
    ) {
        UUID sessionId = extractSessionId(authentication);

        departmentService.createDepartment(
                dto,
                currentUser,
                sessionId
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .build();
    }


    @PatchMapping("/admins/{departmentId}/manager")
    public ResponseEntity<Void> assignManager(
            @PathVariable Long departmentId,
            @RequestParam Long employeeId
    ) {
        departmentService.assignManager(
                departmentId,
                employeeId
        );

        return ResponseEntity.noContent().build();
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