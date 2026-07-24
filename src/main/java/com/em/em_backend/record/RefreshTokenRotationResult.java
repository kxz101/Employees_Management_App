package com.em.em_backend.record;

import com.em.em_backend.model.User;

import java.util.UUID;

public record RefreshTokenRotationResult(
        String rawRefreshToken,
        User user,
        UUID sessionId
) {
}
