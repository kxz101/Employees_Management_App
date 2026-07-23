package com.em.em_backend.service;

import com.em.em_backend.model.RefreshToken;
import com.em.em_backend.model.User;
import org.springframework.stereotype.Service;
import com.em.em_backend.repo.RefreshTokenRepo;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;

@Service
public class RefreshTokenService {

    private final RefreshTokenRepo refreshTokenRepo;
    private final SecureRandom secureRandom;

    public RefreshTokenService(RefreshTokenRepo refreshTokenRepo, SecureRandom secureRandom) {
        this.refreshTokenRepo = refreshTokenRepo;
        this.secureRandom = secureRandom;
    }

//it generates and also saves the refresh token inside the database and returns the raw token (stores hashed)
    public String generateRefreshToken(User user){

        Instant now = Instant.now();
        String rawRefreshToken = generateRawToken();

        RefreshToken refreshToken = new RefreshToken();

        refreshToken.setTokenHash(hashToken(rawRefreshToken));
        refreshToken.setUser(user);
        refreshToken.setCreatedAt(now);
        refreshToken.setExpiresAt(now.plus(7, ChronoUnit.DAYS));

        refreshTokenRepo.save(refreshToken);

        return rawRefreshToken;
    }

    private String generateRawToken(){
        byte[] randomBytes = new byte[32];

        secureRandom.nextBytes(randomBytes);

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
}
