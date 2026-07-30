package com.em.em_backend.service;


import com.em.em_backend.dto.UserCreateRequestDTO;
import com.em.em_backend.exception.ResourceNotFoundException;
import com.em.em_backend.model.RecordType;
import com.em.em_backend.model.RoleEnum;
import com.em.em_backend.model.User;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.em.em_backend.repo.EmployeeRepo;
import com.em.em_backend.repo.UserRepo;
import com.em.em_backend.security.SecurityConfig;
import org.springframework.transaction.annotation.Transactional;
import com.em.em_backend.exception.ResourceConflictException;
import com.em.em_backend.exception.ResourceNotFoundException;
import java.time.LocalDate;
import java.util.UUID;
import com.em.em_backend.dto.UserCreateRequestDTO;
import com.em.em_backend.dto.UserShowDTO;
import java.util.List;
import java.util.UUID;


@Service
public class UserService {
    private final UserRepo userRepo;
    private final EmployeeRepo employeeRepo;
    private final PasswordEncoder passwordEncoder;
    private final SessionLimitService sessionLimitService;
    private final DatabaseLimitService databaseLimitService;


    public UserService(UserRepo userRepo, EmployeeRepo employeeRepo, SecurityConfig securityConfig, PasswordEncoder passwordEncoder, SessionLimitService sessionLimitService, DatabaseLimitService databaseLimitService) {
        this.userRepo = userRepo;
        this.employeeRepo = employeeRepo;
        this.passwordEncoder = passwordEncoder;
        this.sessionLimitService = sessionLimitService;
        this.databaseLimitService = databaseLimitService;
    }

    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public void createUserForEmployee(
            UserCreateRequestDTO dto,
            User currentUser,
            UUID sessionId
    ) {
        databaseLimitService.ensureCanCreate(
                RecordType.USER
        );

        if (dto.getRole() == null) {
            throw new IllegalArgumentException(
                    "A role must be provided."
            );
        }

        if (
                userRepo.existsByEmployeeEmployeeId(
                        dto.getEmployeeId()
                )
        ) {
            throw new ResourceConflictException(
                    "This employee already has a user account."
            );
        }

        if (dto.getRole() == RoleEnum.ADMIN) {
            throw new IllegalArgumentException(
                    "Admin accounts cannot be created from this form."
            );
        }

        if (userRepo.existsByUsername(dto.getUsername())) {
            throw new ResourceConflictException(
                    "The username is already in use."
            );
        }

        var employee = employeeRepo
                .findById(dto.getEmployeeId())
                .orElseThrow(
                        () -> new ResourceNotFoundException(
                                "No employee",
                                dto.getEmployeeId()
                        )
                );

        User newUser = new User();

        newUser.setEmployee(employee);
        newUser.setUsername(dto.getUsername());
        newUser.setPasswordHash(
                passwordEncoder.encode(dto.getPassword())
        );
        newUser.setRole(dto.getRole());
        newUser.setCreationDate(LocalDate.now());
        newUser.setEnabled(true);

        sessionLimitService.consumeCreation(
                sessionId,
                currentUser
        );

        userRepo.save(newUser);
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserShowDTO> showAllUsers() {
        return userRepo
                .findAll()
                .stream()
                .map(this::userToShowDTO)
                .toList();
    }

    private UserShowDTO userToShowDTO(
            User user
    ) {
        UserShowDTO dto =
                new UserShowDTO();

        dto.setUserId(
                user.getUserId()
        );

        dto.setUsername(
                user.getUsername()
        );

        dto.setRole(
                user.getRole()
        );

        dto.setEnabled(
                user.getEnabled()
        );

        dto.setCreationDate(
                user.getCreationDate()
        );

        dto.setEmployeeId(
                user
                        .getEmployee()
                        .getEmployeeId()
        );

        dto.setEmployeeFirstName(
                user
                        .getEmployee()
                        .getFirstName()
        );

        dto.setEmployeeLastName(
                user
                        .getEmployee()
                        .getLastName()
        );

        if (
                user
                        .getEmployee()
                        .getDepartment() != null
        ) {
            dto.setDepartmentName(
                    user
                            .getEmployee()
                            .getDepartment()
                            .getDepartmentName()
            );
        }

        return dto;
    }
}
