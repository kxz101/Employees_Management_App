package com.em.em_backend.dto;

import lombok.Data;
import com.em.em_backend.model.RoleEnum;

@Data
public class UserCreateRequestDTO {


    private Long employeeId;

    private String username;
    private String password;

    private RoleEnum role;

}
