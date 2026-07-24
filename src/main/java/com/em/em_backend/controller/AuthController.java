package com.em.em_backend.controller;


import com.em.em_backend.dto.LoginResponseDTO;
import com.em.em_backend.dto.LoginResult;
import com.em.em_backend.dto.UserLoginDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;
import com.em.em_backend.service.AuthService;

import java.time.Duration;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final boolean cookieSecure;

    public AuthController(AuthService authService,
                          @Value("${app.cookie-secure}") boolean cookieSecure){
        this.authService = authService;
        this.cookieSecure = cookieSecure;
    }

    @GetMapping("/csrf")
    public CsrfToken csrf(CsrfToken csrfToken) {
        return csrfToken;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponseDTO> login(@RequestBody UserLoginDTO dto) {


        LoginResult result = authService.login(dto);

        ResponseCookie refreshCookie = ResponseCookie
                .from("refresh_token", result.getRefreshToken())
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite("Strict")
                .path("/api/auth")
                .maxAge(Duration.ofDays(7))
                .build();

        LoginResponseDTO responseBody = new LoginResponseDTO(
                result.getAccessToken(),
                result.getExpiresInSeconds(),
                result.getRole()
        );


        return ResponseEntity.ok()
                .header(
                        HttpHeaders.SET_COOKIE,
                        refreshCookie.toString()
                )
                .body(responseBody);
    }


}
