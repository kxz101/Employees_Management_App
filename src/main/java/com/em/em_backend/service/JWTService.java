package com.em.em_backend.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import com.em.em_backend.model.RoleEnum;
import com.em.em_backend.model.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.UUID;

@Service
public class JWTService {

    private final SecretKey signingKey;

    public JWTService(@Value("${jwt.secret}") String secret) {
        byte[] keyBytes = Decoders.BASE64.decode(secret);
        this.signingKey = Keys.hmacShaKeyFor(keyBytes);
    }

    public String generateAccessToken(User user, UUID sessionId){

        Instant now = Instant.now();
        Instant expiresAt = now.plus(15, ChronoUnit.MINUTES);

        return Jwts.builder().subject(user.getUserId().toString())
                .claim("role", user.getRole().name())
                .claim("username", user.getUsername())
                .claim("sessionId", sessionId.toString())
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiresAt))
                .signWith(signingKey)
                .compact();
    }


    private Claims extractClaims(String token){
        return Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();

    }

    public String extractUserId(String token) {
        return extractClaims(token).getSubject();
    }

    public RoleEnum extractRole(String token) {
        String role = extractClaims(token).get("role", String.class);
        return RoleEnum.valueOf(role);
    }

    public String extractUsername(String token) {
        return extractClaims(token)
                .get("username", String.class);
    }

    public boolean isTokenValid(String token, User user){
        try {
            Claims claims = extractClaims(token);

            return claims.getSubject().equals(user.getUserId().toString());
        } catch (JwtException | IllegalArgumentException exception) {
            return false;
        }
    }

    public UUID extractSessionId(String token) {
        String sessionId = extractClaims(token)
                .get("sessionId", String.class);

        return UUID.fromString(sessionId);
    }

}
