package com.em.em_backend.dto;

import java.time.Instant;

public record ApiErrorResponseDTO(
        int status,
        String error,
        String message,
        String path,
        Instant timestamp
) {
}