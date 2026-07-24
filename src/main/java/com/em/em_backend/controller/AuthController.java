package com.em.em_backend.controller;


import com.em.em_backend.dto.LoginResponseDTO;
import com.em.em_backend.dto.LoginResult;
import com.em.em_backend.dto.UserLoginDTO;
import com.em.em_backend.exception.InvalidRefreshTokenException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;
import com.em.em_backend.service.AuthService;
import org.springframework.web.server.ResponseStatusException;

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
    public ResponseEntity<LoginResponseDTO> login(
            @RequestBody UserLoginDTO dto
    ) {
        LoginResult result = authService.login(dto);

        ResponseCookie refreshCookie =
                createRefreshCookie(result.getRefreshToken());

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


    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @CookieValue(
                    name = "refresh_token",
                    required = false
            ) String rawRefreshToken
    ) {
        if (rawRefreshToken != null
                && !rawRefreshToken.isBlank()) {
            authService.logout(rawRefreshToken);
        }

        ResponseCookie clearedCookie =
                clearRefreshCookie();

        return ResponseEntity.noContent()
                .header(
                        HttpHeaders.SET_COOKIE,
                        clearedCookie.toString()
                )
                .build();
    }

//helper method
    private ResponseCookie createRefreshCookie(
            String rawRefreshToken
    ) {
        return ResponseCookie
                .from("refresh_token", rawRefreshToken)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite("Strict")
                .path("/api/auth")
                .maxAge(Duration.ofDays(7))
                .build();
    }

    private ResponseCookie clearRefreshCookie() {
        return ResponseCookie
                .from("refresh_token", "")
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite("Strict")
                .path("/api/auth")
                .maxAge(Duration.ZERO)
                .build();
    }

    @PostMapping("/refresh")
    public ResponseEntity<LoginResponseDTO> refresh(
            @CookieValue(
                    name = "refresh_token",
                    required = false
            ) String rawRefreshToken
    ) {
        if (rawRefreshToken == null
                || rawRefreshToken.isBlank()) {
            throw new InvalidRefreshTokenException(
                    "Refresh token is missing"
            );
        }

        LoginResult result =
                authService.refresh(rawRefreshToken);

        ResponseCookie refreshCookie =
                createRefreshCookie(
                        result.getRefreshToken()
                );

        LoginResponseDTO responseBody =
                new LoginResponseDTO(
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
