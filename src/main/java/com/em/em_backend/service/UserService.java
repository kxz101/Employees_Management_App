package com.em.em_backend.service;


import com.em.em_backend.dto.UserCreateRequestDTO;
import com.em.em_backend.exception.ResourceNotFoundException;
import com.em.em_backend.model.RoleEnum;
import com.em.em_backend.model.User;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.em.em_backend.repo.EmployeeRepo;
import com.em.em_backend.repo.UserRepo;
import com.em.em_backend.security.SecurityConfig;

import java.time.LocalDate;


@Service
public class UserService {
    private final UserRepo userRepo;
    private final EmployeeRepo employeeRepo;
    private final PasswordEncoder passwordEncoder;


    public UserService(UserRepo userRepo, EmployeeRepo employeeRepo, SecurityConfig securityConfig, PasswordEncoder passwordEncoder) {
        this.userRepo = userRepo;
        this.employeeRepo = employeeRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @PreAuthorize("hasRole('ADMIN')")
    public void createUserForEmployee(UserCreateRequestDTO dto){
        User newUser = new User();

        if (dto.getRole() == null) {
            throw new IllegalArgumentException(
                    "A role must be provided"
            );
        }

        if (userRepo.existsByEmployeeEmployeeId(dto.getEmployeeId())) {
            throw new IllegalStateException(
                    "This employee already has a user account"
            );
        }

        if(dto.getRole() == RoleEnum.ADMIN){
            throw new IllegalStateException("NOT allowed to create Admin User");
        }

        if(userRepo.existsByUsername(dto.getUsername())){
            throw new IllegalStateException(
                    "Username is already in use"
            );
        }

        newUser.setEmployee(employeeRepo.findById(dto.getEmployeeId()).orElseThrow(
                ()-> new ResourceNotFoundException("No employee with this ID : ", dto.getEmployeeId())
        ));
        newUser.setUsername(dto.getUsername());

        String passwordHash = passwordEncoder.encode(dto.getPassword());
        newUser.setPasswordHash(passwordHash);
        newUser.setRole(dto.getRole());

        newUser.setCreationDate(LocalDate.now());
        newUser.setEnabled(true);

        userRepo.save(newUser);
    }
}
