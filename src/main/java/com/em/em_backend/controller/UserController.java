package com.em.em_backend.controller;

import com.em.em_backend.dto.UserCreateRequestDTO;
import com.em.em_backend.model.User;
import com.em.em_backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(
            UserService userService
    ) {
        this.userService = userService;
    }

    @PostMapping("admins/create")
    public ResponseEntity<Void> createUserForEmployee(
            @Valid @RequestBody UserCreateRequestDTO dto,
            @AuthenticationPrincipal User currentUser,
            Authentication authentication
    ) {
        UUID sessionId = extractSessionId(authentication);

        userService.createUserForEmployee(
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
