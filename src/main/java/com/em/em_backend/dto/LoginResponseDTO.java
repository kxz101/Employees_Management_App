package com.em.em_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import com.em.em_backend.model.RoleEnum;

@Data
@AllArgsConstructor
public class LoginResponseDTO {
    private String accessToken;
    private long expiresInSeconds;
    private RoleEnum role;
}
