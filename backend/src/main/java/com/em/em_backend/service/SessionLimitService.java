package com.em.em_backend.service;

import com.em.em_backend.model.RefreshToken;
import com.em.em_backend.model.User;
import com.em.em_backend.repo.RefreshTokenRepo;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

@Service
public class SessionLimitService {

    private static final int CREATION_LIMIT = 15;

    private final RefreshTokenRepo refreshTokenRepo;

    public SessionLimitService(
            RefreshTokenRepo refreshTokenRepo
    ) {
        this.refreshTokenRepo = refreshTokenRepo;
    }

    public void consumeCreation(UUID sessionId, User currentUser) {
        RefreshToken session = refreshTokenRepo
                .findBySessionId(sessionId)
                .orElseThrow(() ->
                        new AccessDeniedException("Invalid session")
                );

        if (!Objects.equals(
                session.getUser().getUserId(),
                currentUser.getUserId()
        )) {
            throw new AccessDeniedException(
                    "Session does not belong to this user"
            );
        }

        if (session.getRevokedAt() != null
                || session.getExpiresAt().isBefore(Instant.now())) {
            throw new AccessDeniedException(
                    "Session is no longer active"
            );
        }

        if (session.getCreationCounter() >= CREATION_LIMIT) {
            throw new IllegalStateException(
                    "This session has reached its creation limit"
            );
        }

        session.setCreationCounter(
                session.getCreationCounter() + 1
        );
    }

}
