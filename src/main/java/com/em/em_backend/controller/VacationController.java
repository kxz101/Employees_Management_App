package com.em.em_backend.controller;

import com.em.em_backend.dto.VacationRequestDTO;
import com.em.em_backend.dto.VacationShowDTO;
import com.em.em_backend.model.User;
import com.em.em_backend.service.VacationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/vacations")
public class VacationController {

    private final VacationService vacationService;

    public VacationController(
            VacationService vacationService
    ) {
        this.vacationService = vacationService;
    }


    @GetMapping("/me")
    public List<VacationShowDTO> viewOwnRequests(
            @AuthenticationPrincipal User currentUser
    ) {
        return vacationService
                .viewOwnVacationRequests(currentUser);
    }


    @GetMapping("/managers/department")
    public List<VacationShowDTO> viewDepartmentRequests(
            @AuthenticationPrincipal User currentUser
    ) {
        return vacationService
                .viewDepartmentVacationRequests(currentUser);
    }


    @GetMapping("/admins/all")
    public List<VacationShowDTO> viewAllRequests() {
        return vacationService
                .viewAllVacationRequestsAdmin();
    }


    @PostMapping("/submit")
    public ResponseEntity<Void> submitRequest(
            @Valid @RequestBody VacationRequestDTO dto,
            @AuthenticationPrincipal User currentUser,
            Authentication authentication
    ) {
        UUID sessionId = extractSessionId(authentication);

        vacationService.submitVacationRequest(
                currentUser,
                dto,
                sessionId
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .build();
    }


    @PatchMapping("/managers/{vacationId}/approve")
    public ResponseEntity<Void> approveRequest(
            @PathVariable Long vacationId,
            @AuthenticationPrincipal User currentUser
    ) {
        vacationService.reviewVacationRequest(
                currentUser,
                vacationId,
                true
        );

        return ResponseEntity.noContent().build();
    }


    @PatchMapping("/managers/{vacationId}/decline")
    public ResponseEntity<Void> declineRequest(
            @PathVariable Long vacationId,
            @AuthenticationPrincipal User currentUser
    ) {
        vacationService.reviewVacationRequest(
                currentUser,
                vacationId,
                false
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