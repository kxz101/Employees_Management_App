package com.em.em_backend.controller;

import com.em.em_backend.dto.ShiftCreateDTO;
import com.em.em_backend.dto.ShiftShowDTO;
import com.em.em_backend.model.User;
import com.em.em_backend.service.ShiftService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/shifts")
public class ShiftController {

    private final ShiftService shiftService;

    public ShiftController(
            ShiftService shiftService
    ) {
        this.shiftService = shiftService;
    }


    @GetMapping("/me")
    public List<ShiftShowDTO> viewOwnShifts(
            @AuthenticationPrincipal User currentUser
    ) {
        return shiftService.viewOwnShifts(currentUser);
    }


    @GetMapping("/department")
    public List<ShiftShowDTO> viewDepartmentShifts(
            @AuthenticationPrincipal User currentUser
    ) {
        return shiftService.viewDepartmentShifts(
                currentUser
        );
    }


    @GetMapping("/admins/all")
    public List<ShiftShowDTO> viewAllShifts(
            @AuthenticationPrincipal User currentUser
    ) {
        return shiftService
                .viewAllDepartmentsShiftsAdmin(currentUser);
    }


    @PostMapping("/managers/create")
    public ResponseEntity<Void> createShift(
            @Valid @RequestBody ShiftCreateDTO dto,
            @AuthenticationPrincipal User currentUser,
            Authentication authentication
    ) {
        UUID sessionId = extractSessionId(authentication);

        shiftService.createShift(
                currentUser,
                dto,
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