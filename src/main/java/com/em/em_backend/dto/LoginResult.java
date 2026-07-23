package com.em.em_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import com.em.em_backend.model.RoleEnum;

@Data
@AllArgsConstructor
public class LoginResult {

    private  String accessToken;
    private String refreshToken;
    private long expiresInSeconds;
    private RoleEnum role;
}
