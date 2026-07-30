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
import com.em.em_backend.dto.ApiMessageResponseDTO;
import com.em.em_backend.dto.UserCreateRequestDTO;
import java.util.List;
import java.util.UUID;
import com.em.em_backend.dto.UserCreateRequestDTO;
import com.em.em_backend.dto.UserShowDTO;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;


@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(
            UserService userService
    ) {
        this.userService = userService;
    }

    @PostMapping("/admins/create")
    public ResponseEntity<ApiMessageResponseDTO> createUserForEmployee(
            @Valid @RequestBody UserCreateRequestDTO dto,
            @AuthenticationPrincipal User currentUser,
            Authentication authentication
    ) {
        UUID sessionId =
                extractSessionId(authentication);

        userService.createUserForEmployee(
                dto,
                currentUser,
                sessionId
        );

        ApiMessageResponseDTO response =
                new ApiMessageResponseDTO(
                        "User account created successfully."
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping("/admins/all")
    public List<UserShowDTO> showAllUsers() {
        return userService.showAllUsers();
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
