package com.em.em_backend.dto;

import com.em.em_backend.model.RoleEnum;
import lombok.Data;

import java.time.LocalDate;

@Data
public class UserShowDTO {

    private Long userId;
    private String username;
    private RoleEnum role;
    private Boolean enabled;
    private LocalDate creationDate;

    private Long employeeId;
    private String employeeFirstName;
    private String employeeLastName;
    private String departmentName;
}