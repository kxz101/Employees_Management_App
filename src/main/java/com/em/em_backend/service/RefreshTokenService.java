package com.em.em_backend.service;

import com.em.em_backend.exception.InvalidRefreshTokenException;
import com.em.em_backend.model.RefreshToken;
import com.em.em_backend.model.User;
import com.em.em_backend.record.RefreshTokenRotationResult;
import org.springframework.stereotype.Service;
import com.em.em_backend.repo.RefreshTokenRepo;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.UUID;

@Service
public class RefreshTokenService {

    private final RefreshTokenRepo refreshTokenRepo;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    public RefreshTokenService(RefreshTokenRepo refreshTokenRepo) {
        this.refreshTokenRepo = refreshTokenRepo;
    }

//it generates and also saves the refresh token inside the database and returns the raw token (stores hashed)
    public String generateRefreshToken(User user, UUID sessionId){

        Instant now = Instant.now();
        String rawRefreshToken = generateRawToken();

        RefreshToken refreshToken = new RefreshToken();

        refreshToken.setTokenHash(hashToken(rawRefreshToken));
        refreshToken.setUser(user);
        refreshToken.setCreatedAt(now);
        refreshToken.setExpiresAt(now.plus(7, ChronoUnit.DAYS));
        refreshToken.setSessionId(sessionId);

        refreshTokenRepo.save(refreshToken);

        return rawRefreshToken;
    }

    private String generateRawToken(){
        byte[] randomBytes = new byte[32];

        SECURE_RANDOM.nextBytes(randomBytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);
    }

    private String hashToken(String rawToken) {
        try{
            MessageDigest digest = MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    rawToken.getBytes(StandardCharsets.UTF_8)
            );

            return Base64.getUrlEncoder()
                    .withoutPadding()
                    .encodeToString(hash);

        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is not available", exception);
        }
    }

    @Transactional
    public RefreshTokenRotationResult rotateRefreshToken(
            String rawRefreshToken) {
        String tokenHash = hashToken(rawRefreshToken);

        RefreshToken refreshToken = refreshTokenRepo
                .findByTokenHash(tokenHash)
                .orElseThrow(() ->
                        new InvalidRefreshTokenException(
                                "Invalid refresh token"
                        )
                );

        Instant now = Instant.now();

        if (!refreshToken.getExpiresAt().isAfter(now)) {
            throw new InvalidRefreshTokenException(
                    "Refresh token has expired"
            );
        }

        String newRawRefreshToken = generateRawToken();

        refreshToken.setTokenHash(
                hashToken(newRawRefreshToken)
        );

        refreshToken.setExpiresAt(
                now.plus(7, ChronoUnit.DAYS)
        );

        refreshTokenRepo.save(refreshToken);

        return new RefreshTokenRotationResult(
                newRawRefreshToken,
                refreshToken.getUser(),
                refreshToken.getSessionId()
        );
    }
    @Transactional
    public void logout(String rawRefreshToken) {
        String tokenHash = hashToken(rawRefreshToken);

        refreshTokenRepo
                .findByTokenHash(tokenHash)
                .ifPresent(refreshTokenRepo::delete);
    }

}
